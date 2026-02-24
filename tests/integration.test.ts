import { mdToHtml } from '../src/index';

describe('Integration Tests', () => {
  it('should convert simple form with select', async () => {
    const markdown = `@form-start
@select
- Option 1
- Option 2
- Option 3
@form-end`;

    const result = await mdToHtml(markdown);
    expect(result).toContain('<form>');
    expect(result).toContain('</form>');
    expect(result).toContain('<select>');
    expect(result).toContain('Option 1');
    expect(result).toContain('Option 2');
    expect(result).toContain('Option 3');
  });

  it('should convert form with multiple elements', async () => {
    const markdown = `@form-start
@select multiple
- Option 1
- Option 2
@textarea rows="10" cols="10"
@button
Click Me
@form-end`;

    const result = await mdToHtml(markdown);
    expect(result).toContain('<select');
    expect(result).toContain('multiple');
    expect(result).toContain('<textarea');
    expect(result).toContain('rows="10"');
    expect(result).toContain('<button>');
    expect(result).toContain('Click Me');
  });

  it('should convert form with attributes', async () => {
    const markdown = `@form-start action="/submit" method="post"
@input name="username" type="text"
@button
Submit
@form-end`;

    const result = await mdToHtml(markdown);
    expect(result).toContain('action="/submit"');
    expect(result).toContain('method="post"');
    expect(result).toContain('name="username"');
    expect(result).toContain('type="text"');
  });

  it('should handle markdown outside forms', async () => {
    const markdown = `# Heading

@form-start
@button
Click Me
@form-end

More **markdown** text.`;

    const result = await mdToHtml(markdown);
    expect(result).toContain('<h1>Heading</h1>');
    expect(result).toContain('<button>');
    expect(result).toContain('<strong>markdown</strong>');
  });

  it('should handle multiple forms', async () => {
    const markdown = `@form-start
@button
Button 1
@form-end

@form-start
@button
Button 2
@form-end`;

    const result = await mdToHtml(markdown);
    const formMatches = result.match(/<form>/g);
    expect(formMatches).toHaveLength(2);
    expect(result).toContain('Button 1');
    expect(result).toContain('Button 2');
  });

  it('should handle checkbox and radio inputs', async () => {
    const markdown = `@form-start
@checkbox name="agree"
@radio name="choice" value="option1"
@form-end`;

    const result = await mdToHtml(markdown);
    expect(result).toContain('type="checkbox"');
    expect(result).toContain('type="radio"');
    expect(result).toContain('name="agree"');
    expect(result).toContain('name="choice"');
  });

  it('should handle empty form', async () => {
    const markdown = `@form-start
@form-end`;

    const result = await mdToHtml(markdown);
    expect(result).toContain('<form>');
    expect(result).toContain('</form>');
  });

  it('should handle markdown content inside forms', async () => {
    const markdown = `@form-start
This is **bold** text inside the form.

@button
Click Me
@form-end`;

    const result = await mdToHtml(markdown);
    expect(result).toContain('<strong>bold</strong>');
    expect(result).toContain('<button>');
  });

  it('should handle forms without @form-start/@form-end', async () => {
    const markdown = `@select name="subject" multiple
- Option 1
- Option 2
@button
Click Me`;

    const result = await mdToHtml(markdown);
    expect(result).toContain('<form>');
    expect(result).toContain('</form>');
    expect(result).toContain('<select');
    expect(result).toContain('name="subject"');
    expect(result).toContain('multiple');
    expect(result).toContain('<button>');
    expect(result).toContain('Click Me');
  });

  it('should handle @select with multiple attribute after other attributes', async () => {
    const markdown = `@form-start
@select name="subject" multiple
- Option 1
- Option 2
@form-end`;

    const result = await mdToHtml(markdown);
    expect(result).toContain('<select');
    expect(result).toContain('name="subject"');
    expect(result).toContain('multiple');
  });

  it('should handle @select with multiple attribute before other attributes', async () => {
    const markdown = `@form-start
@select multiple name="subject"
- Option 1
- Option 2
@form-end`;

    const result = await mdToHtml(markdown);
    expect(result).toContain('<select');
    expect(result).toContain('name="subject"');
    expect(result).toContain('multiple');
  });

  it('should handle @ symbols in regular markdown text', async () => {
    const markdown = `Contact us at user@example.com

@form-start
@input type="email" name="email"
@form-end`;

    const result = await mdToHtml(markdown);
    // The @ symbol should be preserved (marked may convert emails to mailto links)
    expect(result).toContain('@');
    expect(result).toContain('<input');
    expect(result).toContain('type="email"');
  });

  it('should handle mixed markdown and form directives without explicit tags', async () => {
    const markdown = `# Heading

@select name="country"
- USA
- Canada

Some text here

@button
Submit`;

    const result = await mdToHtml(markdown);
    expect(result).toContain('<h1>Heading</h1>');
    expect(result).toContain('<form>');
    expect(result).toContain('<select');
    expect(result).toContain('Some text here');
    expect(result).toContain('<button>');
  });

  it('should handle both explicit and implicit forms in the same document', async () => {
    const markdown = `@form-start action="/explicit"
@button
Explicit Form
@form-end

@select name="implicit"
- Option 1
@button
Implicit Form`;

    const result = await mdToHtml(markdown);
    expect(result).toContain('action="/explicit"');
    expect(result).toContain('Explicit Form');
    expect(result).toContain('Implicit Form');
    const formMatches = result.match(/<form[^>]*>/g);
    expect(formMatches).toHaveLength(2);
  });

  it('should wrap radio button text in label element', async () => {
    const markdown = `@form-start
@radio name="size" value="small"
Small

@radio name="size" value="medium"
Medium

@radio name="size" value="large"
Large
@form-end`;

    const result = await mdToHtml(markdown);
    
    // Each radio button should be wrapped in a label with its text
    expect(result).toContain('<label>');
    expect(result).toContain('</label>');
    
    // Check that Small text appears after the first radio input in a label
    const smallMatch = result.match(/<label>.*?<input type="radio"[^>]*>.*?Small.*?<\/label>/s);
    expect(smallMatch).not.toBeNull();
    
    // Check that Medium text appears after the second radio input in a label
    const mediumMatch = result.match(/<label>.*?<input type="radio"[^>]*>.*?Medium.*?<\/label>/s);
    expect(mediumMatch).not.toBeNull();
    
    // Check that Large text appears after the third radio input in a label
    const largeMatch = result.match(/<label>.*?<input type="radio"[^>]*>.*?Large.*?<\/label>/s);
    expect(largeMatch).not.toBeNull();
    
    // Verify the text appears on the same line as the input (not in a separate paragraph)
    expect(result).not.toContain('<p>Small</p>');
    expect(result).not.toContain('<p>Medium</p>');
    expect(result).not.toContain('<p>Large</p>');
  });

  it('should not create label for radio button without text', async () => {
    const markdown = `@form-start
@radio name="choice" value="option1"
@form-end`;

    const result = await mdToHtml(markdown);
    
    // Should have the radio input but no label
    expect(result).toContain('<input type="radio"');
    expect(result).toContain('name="choice"');
    expect(result).toContain('value="option1"');
    expect(result).not.toContain('<label>');
  });

  it('should handle radio buttons with markdown in labels', async () => {
    const markdown = `@form-start
@radio name="plan" value="basic"
**Basic** Plan

@radio name="plan" value="pro"
**Pro** Plan
@form-end`;

    const result = await mdToHtml(markdown);
    
    // Labels should contain the markdown-processed text
    expect(result).toContain('<label>');
    expect(result).toContain('<strong>Basic</strong>');
    expect(result).toContain('<strong>Pro</strong>');
    
    // The strong tags should be inside the label, not separate paragraphs
    expect(result).toMatch(/<label>.*?<input type="radio"[^>]*>.*?<strong>Basic<\/strong>.*?<\/label>/s);
  });

  it('should handle checkbox labels the same way as radio buttons', async () => {
    const markdown = `@form-start
@checkbox name="newsletter" value="yes"
Subscribe to newsletter

@checkbox name="terms" value="accepted"
I agree to the **terms**
@form-end`;

    const result = await mdToHtml(markdown);
    
    // Checkboxes should also be wrapped in labels
    expect(result).toContain('<label>');
    expect(result).toContain('Subscribe to newsletter');
    expect(result).toContain('<strong>terms</strong>');
    
    // Text should not be in separate paragraphs
    expect(result).not.toContain('<p>Subscribe to newsletter</p>');
    
    // Verify checkbox is in label with text
    expect(result).toMatch(/<label>.*?<input type="checkbox"[^>]*>.*?Subscribe to newsletter.*?<\/label>/s);
  });
});
