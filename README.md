# md-to-form

A TypeScript library that converts markdown to HTML with special form element support. This library extends standard markdown-to-HTML conversion by adding custom form directives that allow you to create HTML forms directly in your markdown.

## Features

- Convert standard markdown to HTML
- Create HTML forms using special `@` directives
- Support for all standard HTML form elements (select, textarea, button, input, checkbox, radio, label, fieldset, legend)
- Process markdown content inside forms
- Simple attribute syntax for form elements

## Installation

```bash
pnpm add md-to-form
```

or

```bash
npm install md-to-form
```

or

```bash
yarn add md-to-form
```

## Usage

```typescript
import { mdToHtml } from 'md-to-form';

const markdown = `
# My Form

@form-start action="/submit" method="post"
@select name="options" multiple
- Option 1
- Option 2
- Option 3

@textarea rows="10" cols="20" name="message"

@button type="submit"
Click Me

@form-end
`;

const html = await mdToHtml(markdown);
console.log(html);
```

## Form Directive Syntax

### Form Block

Forms are defined using `@form-start` and `@form-end` directives:

```markdown
@form-start [attributes]
<!-- form elements here -->
@form-end
```

**Example:**
```markdown
@form-start action="/submit" method="post"
@button
Submit
@form-end
```

### Select Element

Create a select dropdown with options using a markdown list:

```markdown
@select [attributes]
- Option 1
- Option 2
- Option 3
```

**Example:**
```markdown
@select name="country" multiple
- United States
- Canada
- Mexico
```

### Textarea Element

```markdown
@textarea [attributes]
```

**Example:**
```markdown
@textarea rows="10" cols="20" name="message"
```

### Button Element

The text following the button directive becomes the button content:

```markdown
@button [attributes]
Button Text
```

**Example:**
```markdown
@button type="submit" class="btn-primary"
Click Me
```

### Input Element

```markdown
@input [attributes]
```

**Example:**
```markdown
@input type="text" name="username" placeholder="Enter username"
```

### Checkbox Element

```markdown
@checkbox [attributes]
```

**Example:**
```markdown
@checkbox name="agree" value="yes"
```

### Radio Element

```markdown
@radio [attributes]
```

**Example:**
```markdown
@radio name="choice" value="option1"
```

### Label Element

```markdown
@label [attributes]
Label Text
```

**Example:**
```markdown
@label for="username"
Username
```

### Fieldset Element

```markdown
@fieldset [attributes]
<!-- form elements -->
```

### Legend Element

```markdown
@legend [attributes]
Legend Text
```

## Attribute Syntax

Attributes can be specified in two ways:

1. **Boolean attributes**: Simply write the attribute name
   ```markdown
   @select multiple
   ```

2. **Key-value attributes**: Use `key="value"` syntax
   ```markdown
   @input name="username" type="text"
   ```

3. **Mixed attributes**: Combine both
   ```markdown
   @select multiple name="options" class="form-select"
   ```

## Complete Example

```markdown
# Contact Form

Fill out the form below to contact us.

@form-start action="/contact" method="post"
@input type="text" name="name" placeholder="Your Name" required

@label for="email"
Email Address

@input type="email" name="email" id="email" required

@select name="subject"
- General Inquiry
- Support
- Sales

@textarea rows="5" cols="40" name="message" placeholder="Your message here"

@checkbox name="newsletter" value="yes"
Subscribe to newsletter

@button type="submit" class="btn btn-primary"
Send Message

@form-end

Thank you for your interest!
```

## API

### `mdToHtml(markdown: string): Promise<string>`

Converts markdown text (with optional form directives) to HTML.

**Parameters:**
- `markdown` (string): The markdown text to convert

**Returns:**
- `Promise<string>`: The converted HTML

**Example:**
```typescript
const html = await mdToHtml('# Hello World\n\n@form-start\n@button\nClick\n@form-end');
```

## TypeScript Support

This library is written in TypeScript and includes type definitions. All types are exported for use in your projects:

```typescript
import { FormAttributes, FormBlock, FormElement } from 'md-to-form';
```

## Development

```bash
# Install dependencies
pnpm install

# Build the project
pnpm run build

# Run tests
pnpm test

# Run tests in watch mode
pnpm test:watch
```

## License

MIT
