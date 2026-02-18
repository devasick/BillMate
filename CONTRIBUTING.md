# BillMate - Contributing Guide

Thank you for your interest in contributing! This is a production SaaS, so we maintain high standards.

## How to Contribute

### Reporting Bugs
- Use GitHub Issues
- Include steps to reproduce
- Provide error messages/screenshots
- Mention your environment (OS, Node version)

### Suggesting Features
- Open an issue with [FEATURE] tag
- Explain the use case
- Consider the business value
- Keep it aligned with freelancer needs

### Pull Requests
1. Fork the repo
2. Create a feature branch: `git checkout -b feature/my-feature`
3. Make your changes
4. Test thoroughly
5. Commit with clear messages
6. Push and create PR

### Code Style
- Use ESLint/Prettier (configs included)
- Follow existing patterns
- Comment complex logic
- Keep functions small and focused

### Testing
- Test all new features manually
- Ensure no regressions
- Test payment flow if touching Stripe code
- Verify database migrations

## Development Setup

```bash
# Fork and clone
git clone https://github.com/YOUR_USERNAME/BillMate.git
cd BillMate

# Follow QUICKSTART.md for setup
```

## Areas We Need Help

- [ ] Email notifications (invoice sent, payment received)
- [ ] Invoice templates (different designs)
- [ ] Expense tracking
- [ ] Client portal (clients can view their invoices)
- [ ] Mobile app (React Native)
- [ ] Internationalization (i18n)
- [ ] Dark mode
- [ ] Invoice reminders
- [ ] Recurring invoices
- [ ] Time tracking integration

## Questions?

Open an issue or reach out!

## Code of Conduct

- Be respectful
- Focus on constructive feedback
- Help others learn
- Keep discussions on-topic
