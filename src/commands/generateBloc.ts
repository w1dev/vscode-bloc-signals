import * as vscode from 'vscode';
import * as fs from 'fs';
import * as path from 'path';

const PASCAL_CASE_REGEX = /^[A-Z][A-Za-z0-9]*$/;

function loadTemplate(filename: string): string {
    const templatePath = path.join(__dirname, '..', 'templates', filename);
    return fs.readFileSync(templatePath, 'utf8');
}

const blocTemplate = loadTemplate('bloc.template');
const eventTemplate = loadTemplate('event.template');
const stateTemplate = loadTemplate('state.template');


function pascalToSnake(input: string): string {
    return input
        .replace(/([a-z0-9])([A-Z])/g, '$1_$2')
        .replace(/([A-Z]+)([A-Z][a-z])/g, '$1_$2')
        .toLowerCase();
}

interface CreatedFile {
    relativePath: string;
    absolutePath: string;
}


function renderTemplate(
    template: string,
    pascal: string,
    snake: string,
): string {
    return template
        .replace(/__NAME__/g, pascal)
        .replace(/__SNAKE__/g, snake);
}

async function confirmOverwrite(filePath: string): Promise<boolean> {
    const choice = await vscode.window.showWarningMessage(
        `El archivo "${path.basename(filePath)}" ya existe.`,
        { modal: true },
        'Sobrescribir',
        'Omitir',
    );
    return choice === 'Sobrescribir';
}

async function writeFile(
    baseDir: string,
    relativePath: string,
    contents: string,
): Promise<CreatedFile | null> {
    const absolutePath = path.join(baseDir, relativePath);
    const exists = fs.existsSync(absolutePath);

    if (exists) {
        const ok = await confirmOverwrite(absolutePath);
        if (!ok) {
            return null;
        }
    }

    fs.mkdirSync(path.dirname(absolutePath), { recursive: true });
    fs.writeFileSync(absolutePath, contents, 'utf8');

    return { relativePath, absolutePath };
}


async function pickDestination(uri?: vscode.Uri): Promise<string | undefined> {
    if (uri) {
        return uri.fsPath;
    }

    const folders = vscode.workspace.workspaceFolders;
    if (!folders || folders.length === 0) {
        void vscode.window.showErrorMessage(
            'Abre una carpeta de proyecto antes de generar un Bloc.',
        );
        return undefined;
    }

    const defaultUri = folders[0].uri;
    const selected = await vscode.window.showOpenDialog({
        canSelectFolders: true,
        canSelectFiles: false,
        canSelectMany: false,
        defaultUri,
        title: 'Selecciona la carpeta destino del Bloc',
        openLabel: 'Generar aquí',
    });

    if (!selected || selected.length === 0) {
        return undefined;
    }

    return selected[0].fsPath;
}

export async function generateBloc(uri?: vscode.Uri): Promise<void> {
    const input = await vscode.window.showInputBox({
        prompt: 'Nombre del Bloc (PascalCase, p.ej. Counter, UserProfile)',
        placeHolder: 'Counter',
        validateInput: (value) => {
            if (!value) {
                return 'El nombre no puede estar vacío';
            }
            if (!PASCAL_CASE_REGEX.test(value)) {
                return 'Debe estar en PascalCase y solo contener caracteres alfanuméricos';
            }
            return undefined;
        },
    });

    if (!input) {
        return;
    }

    const destination = await pickDestination(uri);
    if (!destination) {
        return;
    }

    const pascal = input;
    const snake = pascalToSnake(input);

    const filesToCreate: Array<{
        relativePath: string;
        template: string;
    }> = [
        {
            relativePath: path.join('bloc', `${snake}_bloc.dart`),
            template: blocTemplate,
        },
        {
            relativePath: path.join('bloc', `${snake}_event.dart`),
            template: eventTemplate,
        },
        {
            relativePath: path.join('bloc', `${snake}_state.dart`),
            template: stateTemplate,
        },
    ];

    const created: CreatedFile[] = [];
    const skipped: string[] = [];

    for (const file of filesToCreate) {
        const contents = renderTemplate(file.template, pascal, snake);
        const result = await writeFile(destination, file.relativePath, contents);
        if (result) {
            created.push({
                relativePath: file.relativePath,
                absolutePath: result.absolutePath,
            });
        } else {
            skipped.push(file.relativePath);
        }
    }

    if (created.length === 0) {
        void vscode.window.showInformationMessage(
            'No se creó ningún archivo (todos fueron omitidos).',
        );
        return;
    }

    const summary = created.map((f) => f.relativePath).join('\n');
    const skippedMsg =
        skipped.length > 0
            ? `\n\nOmitidos:\n${skipped.join('\n')}`
            : '';

    const open = await vscode.window.showInformationMessage(
        `Bloc "${pascal}" generado:\n${summary}${skippedMsg}`,
        'Abrir carpeta',
    );

    if (open === 'Abrir carpeta') {
        void vscode.env.openExternal(vscode.Uri.file(destination));
    }
}
