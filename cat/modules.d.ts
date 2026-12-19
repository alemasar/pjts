declare module '*.cat' {
  export const path: string
  export const html: string
  const page: { path: string; html: string }
  export default page
}
