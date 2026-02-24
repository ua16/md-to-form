#!/usr/bin/env node

/**
 * Demo application showcasing the md-to-form library functionality
 */

import { mdToHtml } from '../src/index';

async function main() {
  console.log('='.repeat(60));
  console.log('md-to-form Library Demo');
  console.log('='.repeat(60));
  console.log();

  // Example 1: Simple form with select, textarea, and button
  console.log('Example 1: Simple Contact Form');
  console.log('-'.repeat(60));
  const example1 = `
# Contact Form

Fill out the form below to get in touch with us.

@form-start action="/contact" method="post"
@input type="text" name="name" placeholder="Your Name" required

@select name="subject" multiple
- General Inquiry
- Technical Support
- Sales Question
- Feedback

@textarea rows="5" cols="40" name="message" placeholder="Your message here..."

@button type="submit" class="btn-primary"
Send Message

@form-end
`;

  const html1 = await mdToHtml(example1);
  console.log(html1);
  console.log();

  // Example 2: Form with multiple input types
  console.log('Example 2: Registration Form with Multiple Input Types');
  console.log('-'.repeat(60));
  const example2 = `
# Registration

@form-start action="/register" method="post"
@label for="username"
Username

@input type="text" name="username" id="username" required

@label for="email"
Email Address

@input type="email" name="email" id="email" required

@label for="password"
Password

@input type="password" name="password" id="password" required

@select name="country" multiple
- United States
- Canada
- United Kingdom
- Australia
- Germany

@checkbox name="newsletter" value="yes"
Subscribe to newsletter

@radio name="account_type" value="personal"
Personal Account

@radio name="account_type" value="business"
Business Account

@button type="submit"
Create Account

@form-end
`;

  const html2 = await mdToHtml(example2);
  console.log(html2);
  console.log();

  // Example 3: Mixed markdown and forms
  console.log('Example 3: Mixed Markdown Content with Forms');
  console.log('-'.repeat(60));
  const example3 = `
# Product Feedback

We value your feedback! Please let us know what you think about our product.

## Features You Like

@form-start action="/feedback" method="post"
@textarea rows="4" cols="50" name="likes" placeholder="What features do you like?"></textarea>

## Areas for Improvement

@textarea rows="4" cols="50" name="improvements" placeholder="What could be better?"></textarea>

@button type="submit"
Submit Feedback

@form-end

Thank you for taking the time to provide feedback. We appreciate it!

**Note:** All feedback is reviewed by our team.
`;

  const html3 = await mdToHtml(example3);
  console.log(html3);
  console.log();

  // Example 4: Simple survey form
  console.log('Example 4: Survey Form');
  console.log('-'.repeat(60));
  const example4 = `
# Quick Survey

@form-start action="/survey" method="post"
@select name="satisfaction"
- Very Satisfied
- Satisfied
- Neutral
- Dissatisfied
- Very Dissatisfied

@textarea rows="3" cols="30" name="comments" placeholder="Additional comments..."></textarea>

@button type="submit"
Submit Survey

@form-end
`;

  const html4 = await mdToHtml(example4);
  console.log(html4);
  console.log();

  console.log('='.repeat(60));
  console.log('Demo Complete!');
  console.log('='.repeat(60));
}

// Run the demo
main().catch((error) => {
  console.error('Error running demo:', error);
  process.exit(1);
});
