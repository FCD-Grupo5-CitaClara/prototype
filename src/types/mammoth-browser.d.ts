declare module "mammoth/mammoth.browser.js" {
  export function extractRawText(input: {
    arrayBuffer: ArrayBuffer;
  }): Promise<{ value: string; messages: unknown[] }>;
  const porDefecto: { extractRawText: typeof extractRawText } | undefined;
  export default porDefecto;
}
