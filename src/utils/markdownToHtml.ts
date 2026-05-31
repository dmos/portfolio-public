import { marked } from 'marked';
import yaml from 'js-yaml';

export interface MarkdownContent {
  frontmatter: Record<string, any>;
  content: string; // HTML content
  html: string;
}

// Whitelist exactly what the site renders. Anything else stays out of the bundle.
// Case studies (published only — sync script already strips "draft *" and templates)
// @ts-ignore
const caseStudyModules = import.meta.glob('../content/case-studies/*.md', {
  query: '?raw',
  import: 'default',
  eager: false
});

// Experience entries
// @ts-ignore
const experienceModules = import.meta.glob('../content/experience-docs/*.md', {
  query: '?raw',
  import: 'default',
  eager: false
});

// Only the two top-level files the site reads: about.md and narrative.md.
// Listed explicitly so a stray vault file can never sneak into the bundle.
// @ts-ignore
const aboutModule = import.meta.glob('../content/about.md', {
  query: '?raw',
  import: 'default',
  eager: false
});
// @ts-ignore
const narrativeModule = import.meta.glob('../content/narrative.md', {
  query: '?raw',
  import: 'default',
  eager: false
});

const modules = {
  ...caseStudyModules,
  ...experienceModules,
  ...aboutModule,
  ...narrativeModule,
};

function shouldExcludeFile(path: string): boolean {
  if (path.includes('_CASE_STUDY_TEMPLATE')) return true;
  if (path.includes('/case-studies/_')) return true;
  if (path.includes('draft ')) return true;
  return false;
}

// We don't need separate caseStudyModules if we use a recursive glob above,
// but we might want to keep getAllCaseStudies efficient. 
// Actually, using one map is cleaner for getPageContent.

async function parseMarkdown(raw: string): Promise<MarkdownContent> {
  // More robust regex that handles optional whitespace at start
  const pattern = /^\s*---[\r\n]+([\s\S]*?)[\r\n]+---([\s\S]*)$/;
  const match = raw.match(pattern);
  
  let data: any = {};
  let content = raw;

  if (match) {
    try {
      data = yaml.load(match[1]) || {};
      content = match[2];
    } catch (e) {
      console.error("Failed to parse YAML frontmatter:", e);
    }
  } else {
      console.warn("No frontmatter found in markdown file");
  }

  // Convert Obsidian wiki-link images ![[filename.png]] to standard markdown images
  // ![[Pasted image 20260107234030.png]] -> ![Pasted image 20260107234030.png](/images/case-studies/Pasted%20image%2020260107234030.png)
  const processedContent = content.replace(/!\[\[(.*?)\]\]/g, (_match, filename) => {
    const encodedFilename = filename.split(' ').map(encodeURIComponent).join('%20');
    return `![${filename}](/images/case-studies/${encodedFilename})`;
  });

  const rawHtml = await marked(processedContent);
  const html = wrapImagesInFigures(rawHtml);

  return {
    frontmatter: data,
    content: processedContent,
    html: html
  };
}

/**
 * Promote image + adjacent bold caption to a proper <figure> + <figcaption>.
 *
 * Handles both shapes marked can emit, depending on whether the caption sits
 * on the line immediately after the image (no blank line, with a hard break)
 * or after a blank line:
 *
 *   Shape A — same paragraph, joined by <br>:
 *     <p><img ...><br><strong>Caption</strong></p>
 *
 *   Shape B — two separate paragraphs:
 *     <p><img ...></p>
 *     <p><strong>Caption</strong></p>
 *
 * Both become:
 *   <figure><img ...><figcaption>Caption</figcaption></figure>
 *
 * Bare images (no bold caption following) are still wrapped in <figure>
 * for consistent margins and styling.
 */
function wrapImagesInFigures(html: string): string {
  let out = html;

  // Shape A: img and strong in the same <p>, with only whitespace or <br>
  // between them. Marked emits the image on its own line followed by the
  // bold caption when the markdown has no blank line between them.
  out = out.replace(
    /<p>\s*(<img\b[^>]*>)\s*(?:<br\s*\/?>)?\s*<strong>([\s\S]*?)<\/strong>\s*<\/p>/g,
    (_m, imgTag, caption) =>
      `<figure>${imgTag}<figcaption>${caption}</figcaption></figure>`,
  );

  // Shape B: img <p> followed by separate <p><strong>caption</strong></p>
  out = out.replace(
    /<p>\s*(<img\b[^>]*>)\s*<\/p>\s*<p>\s*<strong>([\s\S]*?)<\/strong>\s*<\/p>/g,
    (_m, imgTag, caption) =>
      `<figure>${imgTag}<figcaption>${caption}</figcaption></figure>`,
  );

  // Remaining bare <p><img></p> — upgrade to <figure> for consistent margins
  out = out.replace(
    /<p>\s*(<img\b[^>]*>)\s*<\/p>/g,
    (_m, imgTag) => `<figure>${imgTag}</figure>`,
  );

  return out;
}

export async function getPageContent(slug: string): Promise<MarkdownContent | null> {
  const path = `../content/${slug}.md`;
  
  // Check if file should be excluded
  if (shouldExcludeFile(path)) {
    console.warn(`File excluded from loading: ${path}`);
    return null;
  }
  
  if (!modules[path]) {
    console.error(`Markdown file not found: ${path}`);
    console.log('Available modules:', Object.keys(modules).filter(p => !shouldExcludeFile(p)));
    return null;
  }
  
  try {
    const raw = await modules[path]() as string;
    return parseMarkdown(raw);
  } catch (e) {
    console.error("Error parsing markdown:", e);
    return null;
  }
}

export async function getAllCaseStudies(): Promise<MarkdownContent[]> {
  const studies: MarkdownContent[] = [];
  
  for (const path in modules) {
    // Only include files from case-studies folder, excluding drafts and templates
    if (path.includes('/case-studies/') && 
        !path.includes('_CASE_STUDY_TEMPLATE') &&
        !shouldExcludeFile(path)) {
        try {
            const raw = await modules[path]() as string;
            const data = await parseMarkdown(raw);
            if (data.frontmatter.id) { // Only include if it has an ID
                studies.push(data);
            }
        } catch (e) {
            console.error(`Error parsing case study ${path}:`, e);
        }
    }
  }
  
  // Sort by category then title for consistent ordering
  return studies.sort((a, b) => {
    const catCompare = (a.frontmatter.category || '').localeCompare(b.frontmatter.category || '');
    if (catCompare !== 0) return catCompare;
    return (a.frontmatter.title || '').localeCompare(b.frontmatter.title || '');
  });
}

export async function getAllExperience(): Promise<MarkdownContent[]> {
  const experiences: MarkdownContent[] = [];
  
  for (const path in modules) {
    // Only include files from experience-docs folder
    if (path.includes('/experience-docs/') && !shouldExcludeFile(path)) {
        try {
            const raw = await modules[path]() as string;
            const data = await parseMarkdown(raw);
            if (data.frontmatter.id) { // Only include if it has an ID
                experiences.push(data);
            }
        } catch (e) {
            console.error(`Error parsing experience ${path}:`, e);
        }
    }
  }
  
  // Sort by period (most recent first) - parse the year from period
  return experiences.sort((a, b) => {
    const periodA = a.frontmatter.period || '';
    const periodB = b.frontmatter.period || '';
    // Extract year from period (e.g., "January 2025 - Present" -> 2025)
    const yearA = parseInt(periodA.match(/\d{4}/)?.[0] || '0');
    const yearB = parseInt(periodB.match(/\d{4}/)?.[0] || '0');
    return yearB - yearA; // Most recent first
  });
}
