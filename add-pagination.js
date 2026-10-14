const fs = require('fs');
const path = require('path');

function walkDir(dir, callback) {
  fs.readdirSync(dir).forEach(f => {
    let dirPath = path.join(dir, f);
    let isDirectory = fs.statSync(dirPath).isDirectory();
    isDirectory ? walkDir(dirPath, callback) : callback(path.join(dir, f));
  });
}

const dashboardDir = path.join(__dirname, 'src/app/(dashboard)');

walkDir(dashboardDir, (filePath) => {
  if (filePath.endsWith('page.tsx')) {
    let content = fs.readFileSync(filePath, 'utf8');

    // Check if it already has PaginationControls
    if (content.includes('PaginationControls')) return;

    // Check if it fetches data with findMany
    const findManyRegex = /const\s+([a-zA-Z0-9_]+)\s*=\s*await\s+prisma\.([a-zA-Z0-9_]+)\.findMany\(\s*\{([\s\S]*?)\}\s*\);/g;
    let match = findManyRegex.exec(content);

    if (match) {
      const varName = match[1];
      const modelName = match[2];
      const findManyArgs = match[3];

      // Exclude small tables like dashboard summaries if they only take a few, but let's apply to all as requested
      // We will replace the searchParams to include page
      
      let newContent = content;
      
      // 1. Add import
      newContent = newContent.replace('import prisma from "@/lib/prisma";', 'import prisma from "@/lib/prisma";\nimport { PaginationControls } from "@/components/pagination-controls";');

      // 2. Add searchParams if not exists, or replace existing
      if (newContent.includes('export default async function')) {
        newContent = newContent.replace(/export default async function ([a-zA-Z0-9_]+)\(\s*(?:props:\s*\{[^}]*\}\s*)?\)\s*\{/, 
          'export default async function $1(props: { searchParams: Promise<{ q?: string, page?: string }> }) {');
      }

      // 3. Insert pagination logic right before the findMany
      const paginationLogic = `
  const searchParams = await props.searchParams.catch(() => ({}));
  const page = Math.max(1, parseInt(searchParams?.page || "1") || 1);
  const limit = 10;
  const skip = (page - 1) * limit;

  const [totalCount, ${varName}] = await Promise.all([
    prisma.${modelName}.count({ ${findManyArgs.includes('where:') ? 'where: {' + findManyArgs.split('where: {')[1].split('}')[0] + '}' : ''} }),
    prisma.${modelName}.findMany({${findManyArgs}, skip, take: limit })
  ]);

  const totalPages = Math.ceil(totalCount / limit);
`;
      
      // Replace the old findMany
      newContent = newContent.replace(match[0], paginationLogic);

      // 4. Inject <PaginationControls> at the end of the return statement before the last </div>
      // We'll look for the last </div>\n  ); or similar
      const returnMatch = newContent.lastIndexOf('</div>');
      if (returnMatch !== -1) {
        newContent = newContent.substring(0, returnMatch) + `\n      {totalPages > 1 && (\n        <PaginationControls currentPage={page} totalPages={totalPages} />\n      )}\n    </div>` + newContent.substring(returnMatch + 6);
      }

      fs.writeFileSync(filePath, newContent, 'utf8');
      console.log('Updated: ' + filePath);
    }
  }
});
