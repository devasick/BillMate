import PDFDocument from 'pdfkit';

const pdfService = {
  generateInvoicePDF: async ({ invoice, items, user }) => {
    return new Promise((resolve, reject) => {
      try {
        const doc = new PDFDocument({ margin: 50 });
        const buffers = [];

        doc.on('data', buffers.push.bind(buffers));
        doc.on('end', () => {
          const pdfBuffer = Buffer.concat(buffers);
          resolve(pdfBuffer);
        });

        // Header
        doc.fontSize(28).text('INVOICE', { align: 'right' });
        doc.moveDown();

        // Company info (from user)
        doc.fontSize(12).fillColor('#333');
        doc.text(user.full_name || user.email, { align: 'left' });
        if (user.company_name) {
          doc.text(user.company_name);
        }
        doc.moveDown();

        // Invoice details
        doc.fontSize(10).fillColor('#666');
        doc.text(`Invoice Number: ${invoice.invoice_number}`, { align: 'right' });
        doc.text(`Issue Date: ${formatDate(invoice.issue_date)}`, { align: 'right' });
        if (invoice.due_date) {
          doc.text(`Due Date: ${formatDate(invoice.due_date)}`, { align: 'right' });
        }
        doc.text(`Status: ${invoice.status.toUpperCase()}`, { align: 'right' });
        doc.moveDown(2);

        // Bill to
        doc.fontSize(12).fillColor('#333').text('BILL TO:');
        doc.fontSize(10).fillColor('#666');
        if (invoice.client_name) {
          doc.text(invoice.client_name);
        }
        if (invoice.client_company) {
          doc.text(invoice.client_company);
        }
        if (invoice.client_email) {
          doc.text(invoice.client_email);
        }
        if (invoice.client_address) {
          doc.text(invoice.client_address);
        }
        doc.moveDown(2);

        // Table header
        const tableTop = doc.y;
        const descriptionX = 50;
        const quantityX = 320;
        const priceX = 400;
        const amountX = 480;

        doc.fontSize(10).fillColor('#333').font('Helvetica-Bold');
        doc.text('Description', descriptionX, tableTop);
        doc.text('Qty', quantityX, tableTop);
        doc.text('Price', priceX, tableTop);
        doc.text('Amount', amountX, tableTop);

        // Draw line
        doc.moveTo(50, tableTop + 15).lineTo(550, tableTop + 15).stroke();

        // Table items
        doc.font('Helvetica').fillColor('#666');
        let yPos = tableTop + 25;

        items.forEach((item) => {
          if (yPos > 700) {
            doc.addPage();
            yPos = 50;
          }

          doc.text(item.description, descriptionX, yPos, { width: 250 });
          doc.text(item.quantity.toString(), quantityX, yPos);
          doc.text(`€${parseFloat(item.unit_price).toFixed(2)}`, priceX, yPos);
          doc.text(`€${parseFloat(item.amount).toFixed(2)}`, amountX, yPos);
          yPos += 30;
        });

        // Draw line before totals
        doc.moveTo(50, yPos).lineTo(550, yPos).stroke();
        yPos += 10;

        // Totals
        doc.font('Helvetica-Bold').fillColor('#333');
        doc.text('Subtotal:', 400, yPos);
        doc.font('Helvetica').text(`€${parseFloat(invoice.subtotal).toFixed(2)}`, 480, yPos);
        yPos += 20;

        if (invoice.tax_rate > 0) {
          doc.font('Helvetica-Bold');
          doc.text(`Tax (${invoice.tax_rate}%):`, 400, yPos);
          doc.font('Helvetica').text(`€${parseFloat(invoice.tax_amount).toFixed(2)}`, 480, yPos);
          yPos += 20;
        }

        doc.fontSize(14).font('Helvetica-Bold');
        doc.text('TOTAL:', 400, yPos);
        doc.text(`€${parseFloat(invoice.total).toFixed(2)}`, 480, yPos);

        // Notes
        if (invoice.notes) {
          yPos += 40;
          doc.fontSize(10).font('Helvetica-Bold').fillColor('#333');
          doc.text('Notes:', 50, yPos);
          doc.font('Helvetica').fillColor('#666');
          doc.text(invoice.notes, 50, yPos + 15, { width: 500 });
        }

        // Footer
        doc.fontSize(8).fillColor('#999');
        doc.text(
          'Thank you for your business!',
          50,
          750,
          { align: 'center', width: 500 }
        );

        doc.end();
      } catch (error) {
        reject(error);
      }
    });
  }
};

function formatDate(date) {
  if (!date) return '';
  const d = new Date(date);
  return d.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric'
  });
}

export default pdfService;
