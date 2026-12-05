
const fs = require('node:fs');
const { spawnSync } = require('node:child_process');

const clientFile = 'backend/routes/clientRoutes.js';
const projectFile = 'backend/routes/projectRoutes.js';

function replaceOnce(source, pattern, replacement, label) {
    let count = 0;
    const updated = source.replace(pattern, (...args) => {
        count++;
        return typeof replacement === 'function' ? replacement(...args) : replacement;
    });
    if (count !== 1) throw new Error(`Expected one match for ${label}; found ${count}. No files updated.`);
    return updated;
}

function checkSyntax(source, file) {
    const result = spawnSync(process.execPath, ['--input-type=module', '--check'], { input: source, encoding: 'utf8' });
    if (result.status !== 0) throw new Error(`${file}: ${result.stderr || result.error}`);
}

if (!fs.existsSync('backend/middleware/ownerReadAccess.js')) {
    throw new Error('Copy backend/middleware/ownerReadAccess.js first.');
}

let clients = fs.readFileSync(clientFile, 'utf8');
let projects = fs.readFileSync(projectFile, 'utf8');

if (clients.includes('ownerReadAccess') || projects.includes('ownerReadAccess')) {
    throw new Error('Owner changes already exist in one or both routes. Review them before applying again.');
}

const importLine = /import authorizeRoles from ["']\.\.\/middleware\/roleMiddleware\.js["'];/g;
const addImport = value => value + '\nimport ownerReadAccess from "../middleware/ownerReadAccess.js";';

clients = replaceOnce(clients, importLine, addImport, 'client authorization import');
clients = replaceOnce(clients,
    /router\.use\(authenticateToken,\s*authorizeRoles\(["']Manager["']\)\);/g,
    'router.use(authenticateToken);\n\nconst managerOnly = authorizeRoles("Manager");\nconst clientRead = ownerReadAccess("clients", "Manager");\nconst projectRead = ownerReadAccess("projects", "Manager");',
    'client router authentication');

const clientReads = [
    ['/', 'clientRead'],
    ['/:id', 'clientRead'],
    ['/:id/checklists/:projectId', 'clientRead, projectRead']
];
for (const [path, middleware] of clientReads) {
    const route = new RegExp(`router\\.get\\(\\s*(['"])${path}\\1\\s*,`, 'g');
    clients = replaceOnce(clients, route, match => `${match} ${middleware},`, `GET clients${path}`);
}
for (const [method, path] of [['post', '/'], ['put', '/:id'], ['put', '/:id/checklists/:projectId']]) {
    const route = new RegExp(`router\\.${method}\\(\\s*(['"])${path}\\1\\s*,`, 'g');
    clients = replaceOnce(clients, route, match => `${match} managerOnly,`, `${method.toUpperCase()} clients${path}`);
}

projects = replaceOnce(projects, importLine, addImport, 'project authorization import');
projects = replaceOnce(projects,
    /const managerOnly\s*=\s*\[\s*authenticateToken,\s*authorizeRoles\(["']Manager["']\)\s*\];/g,
    match => match + '\n\nconst projectRead = [authenticateToken, ownerReadAccess("projects", "Manager")];',
    'project manager middleware');
for (const path of ['/', '/:id', '/:id/workflow', '/:id/tasks']) {
    const route = new RegExp(`router\\.get\\(\\s*(['"])${path}\\1\\s*,\\s*\\.\\.\\.managerOnly\\s*,`, 'g');
    projects = replaceOnce(projects, route, match => match.replace('...managerOnly', '...projectRead'), `GET projects${path}`);
}

checkSyntax(clients, clientFile);
checkSyntax(projects, projectFile);
// All expected edits and syntax checks must pass before any write.
fs.writeFileSync(clientFile, clients);
fs.writeFileSync(projectFile, projects);
console.log('Updated clientRoutes.js and projectRoutes.js. Existing write permissions retained.');
