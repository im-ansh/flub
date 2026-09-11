const fs = require('fs');
const path = require('path');

function replaceInFile(filePath, replacements) {
  let content = fs.readFileSync(filePath, 'utf8');
  for (const [search, replace] of replacements) {
    content = content.split(search).join(replace);
  }
  fs.writeFileSync(filePath, content, 'utf8');
  console.log(`Updated ${filePath}`);
}

// 1. Servers Sidebar
replaceInFile('src/components/servers-sidebar.tsx', [
  ['w-[72px]', 'w-[60px]'],
  ['py-3 gap-2', 'py-2 gap-1.5'],
  ['h-10 scale-100', 'h-8 scale-100'],
  ['h-5 scale-0', 'h-4 scale-0'],
  ['h-12 w-12', 'h-10 w-10'],
  ['rounded-[24px]', 'rounded-[20px]'],
  ['rounded-[16px]', 'rounded-[12px]'],
  ['h-6 w-6', 'h-5 w-5'],
  ['text-sm', 'text-xs'],
]);

// 2. App Sidebar
replaceInFile('src/components/app-sidebar.tsx', [
  ['w-60', 'w-56'],
  ['h-12 border-b', 'h-10 border-b'],
  ['px-4 shadow-md', 'px-3 shadow-sm'],
  ['text-[15px]', 'text-[14px]'],
  ['py-3 px-2 space-y-4', 'py-2 px-1.5 space-y-3'],
  ['py-1.5', 'py-1'],
  ['h-[52px]', 'h-12'],
  ['h-8 w-8', 'h-7 w-7'],
]);

// 3. Chat Area
replaceInFile('src/components/chat-area.tsx', [
  ['h-12 border-b', 'h-10 border-b'],
  ['h-[68px] w-[68px]', 'h-12 w-12'],
  ['text-[32px]', 'text-2xl'],
  ['my-4', 'my-3'],
  ['h-10 w-10 mt-0.5', 'h-8 w-8 mt-1'],
  ['text-[15px]', 'text-[14px]'],
  ['leading-[1.375rem]', 'leading-snug'],
  ['px-4 py-2.5', 'px-3 py-2'],
  ['h-6 w-6', 'h-5 w-5'],
  ['h-5 w-5', 'h-4 w-4'], // icons in header
]);

// 4. Members Sidebar
replaceInFile('src/components/members-sidebar.tsx', [
  ['w-60', 'w-56'],
  ['py-4 px-2 space-y-6', 'py-2 px-1.5 space-y-4'],
  ['py-1.5', 'py-1'],
  ['h-8 w-8', 'h-7 w-7'],
]);
