// Define the type for import.meta to avoid TS errors without ignoring
interface ImportMeta {
  glob: (pattern: string, options?: any) => Record<string, () => Promise<string>>;
}

