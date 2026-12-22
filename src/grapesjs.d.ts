// Deklarasi tipe minimal untuk grapesjs 0.21 yang tidak menyertakan file tipe.
// Tipe dibiarkan `any` agar kode plugin tetap bisa memakai nama Editor, Plugin, BlockProperties.
declare module 'grapesjs' {
  export type Editor = any;
  export type BlockProperties = any;
  export type Plugin<T = any> = (editor: any, opts?: T) => void;
}
