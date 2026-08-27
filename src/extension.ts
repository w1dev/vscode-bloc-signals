import * as vscode from 'vscode';
import { generateBloc } from './commands/generateBloc';
import { registerBlocSignalsCodeActions } from './codeActions/blocSignalsCodeActions';

export function activate(context: vscode.ExtensionContext): void {
    const generateBlocCommand = vscode.commands.registerCommand(
        'blocSignalsGenerator.generateBloc',
        (uri?: vscode.Uri) => {
            void generateBloc(uri);
        },
    );

    context.subscriptions.push(generateBlocCommand);
    registerBlocSignalsCodeActions(context);
}

export function deactivate(): void {}
