// Importação de arquivos do repositório nos testes (esbuild `with { loader }`).
declare module '*.html' { const conteudo: string; export default conteudo; }
declare module '*.txt' { const conteudo: string; export default conteudo; }
declare module '*.htaccess' { const conteudo: string; export default conteudo; }
