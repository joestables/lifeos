/** What the Edge Functions' entry files use of Deno, so they are type-checked as the rest is. */
declare const Deno: {
  env: { get(name: string): string | undefined }
  serve(handler: (req: Request) => Response | Promise<Response>): void
}
