import * as vscode from 'vscode';

interface WidgetTemplate {
    title: string;
    snippetEmpty: string;
    wrap: (text: string) => string;
}

function analyzeText(text: string): {
    hasReturn: boolean;
    hasTerminator: boolean;
} {
    const trimmed = text.trim();
    return {
        hasReturn: trimmed.startsWith('return '),
        hasTerminator:
            trimmed.endsWith(';') || trimmed.endsWith(','),
    };
}

const WIDGETS: WidgetTemplate[] = [
    {
        title: 'Wrap with BlocSignalBuilder',
        snippetEmpty:
            'BlocSignalBuilder<${1:B}, ${2:S}>(\n' +
            '  builder: (context, state) {\n' +
            '    $0\n' +
            '  },\n' +
            ')',
        wrap: (text) => {
            const { hasReturn, hasTerminator } = analyzeText(text);
            return [
                'BlocSignalBuilder<${1:B}, ${2:S}>(',
                '  builder: (context, state) {',
                '    ' +
                    (hasReturn ? '' : 'return ') +
                    '$TM_SELECTED_TEXT' +
                    (hasTerminator ? '' : ';'),
                '  },',
                ')',
            ].join('\n');
        },
    },
    {
        title: 'Wrap with BlocSignalListener',
        snippetEmpty:
            'BlocSignalListener<${1:B}, ${2:S}>(\n' +
            '  listener: (context, state) {\n' +
            '    $0\n' +
            '  },\n' +
            '  child: const SizedBox.shrink(),\n' +
            ')',
        wrap: (text) => {
            const { hasTerminator } = analyzeText(text);
            return [
                'BlocSignalListener<${1:B}, ${2:S}>(',
                '  listener: (context, state) {',
                '    // TODO: side-effect',
                '  },',
                '  child: $TM_SELECTED_TEXT' + (hasTerminator ? '' : ';') + ',',
                ')',
            ].join('\n');
        },
    },
    {
        title: 'Wrap with BlocSignalConsumer',
        snippetEmpty:
            'BlocSignalConsumer<${1:B}, ${2:S}>(\n' +
            '  listener: (context, state) {\n' +
            '    $0\n' +
            '  },\n' +
            '  builder: (context, state) {\n' +
            '    // TODO: build UI\n' +
            '  },\n' +
            ')',
        wrap: (text) => {
            const { hasReturn, hasTerminator } = analyzeText(text);
            return [
                'BlocSignalConsumer<${1:B}, ${2:S}>(',
                '  listener: (context, state) {',
                '    // TODO: side-effect',
                '  },',
                '  builder: (context, state) {',
                '    ' +
                    (hasReturn ? '' : 'return ') +
                    '$TM_SELECTED_TEXT' +
                    (hasTerminator ? '' : ';'),
                '  },',
                ')',
            ].join('\n');
        },
    },
    {
        title: 'Wrap with BlocSignalSelector',
        snippetEmpty:
            'BlocSignalSelector<${1:B}, ${2:S}, ${3:R}>(\n' +
            '  selector: (state) => $0,\n' +
            '  builder: (context, value) {\n' +
            '    // TODO: build UI\n' +
            '  },\n' +
            ')',
        wrap: (text) => {
            const { hasReturn, hasTerminator } = analyzeText(text);
            return [
                'BlocSignalSelector<${1:B}, ${2:S}, ${3:R}>(',
                '  selector: (state) => state.someValue, // TODO',
                '  builder: (context, value) {',
                '    ' +
                    (hasReturn ? '' : 'return ') +
                    '$TM_SELECTED_TEXT' +
                    (hasTerminator ? '' : ';'),
                '  },',
                ')',
            ].join('\n');
        },
    },
];

export function registerBlocSignalsCodeActions(
    context: vscode.ExtensionContext,
): void {
    const provider: vscode.CodeActionProvider = {
        provideCodeActions(
            document: vscode.TextDocument,
            range: vscode.Range | vscode.Selection,
        ): vscode.CodeAction[] {
            const effectiveRange = resolveWrapRange(document, range);
            if (!effectiveRange) {
                return [];
            }

            return WIDGETS.map((widget) =>
                buildCodeAction(widget, document, effectiveRange),
            );
        },
    };

    const selector: vscode.DocumentSelector = {
        scheme: 'file',
        language: 'dart',
    };

    context.subscriptions.push(
        vscode.languages.registerCodeActionsProvider(selector, provider, {
            providedCodeActionKinds: [vscode.CodeActionKind.RefactorRewrite],
        }),
    );
}

function resolveWrapRange(
    document: vscode.TextDocument,
    range: vscode.Range | vscode.Selection,
): vscode.Range | null {
    if (!range.isEmpty) {
        // Con selección: solo aceptamos rangos balanceados y con
        // suficiente longitud para evitar inserciones accidentales.
        if (range.end.line === range.start.line &&
            range.end.character - range.start.character < 4) {
            return null;
        }
        return isBalanced(document, range) ? range : null;
    }


    const widgetRange = findEnclosingWidget(document, range.start);
    if (widgetRange) {
        return widgetRange;
    }
    if (isInsideIdentifier(document, range.start)) {
        return null;
    }

    return range;
}

function findEnclosingWidget(
    document: vscode.TextDocument,
    position: vscode.Position,
): vscode.Range | null {
    const text = document.getText();
    const offset = document.offsetAt(position);

    // 1. Expandir al identificador completo.
    let identStart = offset;
    while (identStart > 0 && /[A-Za-z0-9_]/.test(text[identStart - 1])) {
        identStart -= 1;
    }
    let identEnd = offset;
    while (identEnd < text.length && /[A-Za-z0-9_]/.test(text[identEnd])) {
        identEnd += 1;
    }
    if (identEnd === identStart) {
        return null;
    }

    // 2. Debe empezar con mayúscula (heurística de widgets).
    const firstChar = text[identStart];
    if (firstChar !== firstChar.toUpperCase() || !/[A-Z]/.test(firstChar)) {
        return null;
    }

    // 3. Saltar whitespace.
    let cursor = identEnd;
    while (cursor < text.length && /\s/.test(text[cursor])) {
        cursor += 1;
    }

    // 4. Saltar genéricos `<...>` opcionales (con profundidad balanceada).
    if (cursor < text.length && text[cursor] === '<') {
        let depth = 1;
        cursor += 1;
        while (cursor < text.length && depth > 0) {
            const ch = text[cursor];
            if (ch === '<') {
                depth += 1;
            } else if (ch === '>') {
                depth -= 1;
            }
            cursor += 1;
        }
        while (cursor < text.length && /\s/.test(text[cursor])) {
            cursor += 1;
        }
    }

    // 5. Debe haber un `(` a continuación.
    if (cursor >= text.length || text[cursor] !== '(') {
        return null;
    }

    // 6. Buscar el `)` matching.
    let parenDepth = 1;
    let i = cursor + 1;
    let inString = false;
    let stringQuote = '';
    let inLineComment = false;
    let inBlockComment = false;

    while (i < text.length && parenDepth > 0) {
        const ch = text[i];
        const next = i + 1 < text.length ? text[i + 1] : '';

        if (inLineComment) {
            if (ch === '\n') {
                inLineComment = false;
            }
            i += 1;
            continue;
        }
        if (inBlockComment) {
            if (ch === '*' && next === '/') {
                inBlockComment = false;
                i += 1;
            }
            i += 1;
            continue;
        }
        if (inString) {
            if (ch === '\\') {
                i += 2;
                continue;
            }
            if (ch === stringQuote) {
                inString = false;
            }
            i += 1;
            continue;
        }

        if (ch === '/' && next === '/') {
            inLineComment = true;
            i += 2;
            continue;
        }
        if (ch === '/' && next === '*') {
            inBlockComment = true;
            i += 2;
            continue;
        }
        if (ch === '"' || ch === "'") {
            inString = true;
            stringQuote = ch;
            i += 1;
            continue;
        }

        if (ch === '(') {
            parenDepth += 1;
        } else if (ch === ')') {
            parenDepth -= 1;
        }
        i += 1;
    }

    if (parenDepth !== 0) {
        return null;
    }

    return new vscode.Range(
        document.positionAt(identStart),
        document.positionAt(i),
    );
}


function isInsideIdentifier(
    document: vscode.TextDocument,
    position: vscode.Position,
): boolean {
    const line = document.lineAt(position.line).text;
    const before = position.character > 0 ? line[position.character - 1] : '';
    const after = position.character < line.length ? line[position.character] : '';
    const isIdent = (c: string) => /[A-Za-z0-9_]/.test(c);
    return isIdent(before) && isIdent(after);
}

function buildCodeAction(
    widget: WidgetTemplate,
    document: vscode.TextDocument,
    range: vscode.Range,
): vscode.CodeAction {
    const action = new vscode.CodeAction(
        widget.title,
        vscode.CodeActionKind.RefactorRewrite,
    );

    const snippetSource = range.isEmpty
        ? widget.snippetEmpty
        : widget.wrap(document.getText(range));

    const snippet = new vscode.SnippetString(snippetSource);
    const edit = new vscode.WorkspaceEdit();
    edit.set(document.uri, [new vscode.SnippetTextEdit(range, snippet)]);
    action.edit = edit;

    return action;
}

function isBalanced(
    document: vscode.TextDocument,
    range: vscode.Range,
): boolean {
    const text = document.getText();
    const startOffset = document.offsetAt(range.start);
    const endOffset = document.offsetAt(range.end);

    let balance = 0;
    walkBalanced(text, startOffset, endOffset, (char) => {
        if (char === '(' || char === '{') {
            balance += 1;
        } else if (char === ')' || char === '}') {
            balance -= 1;
        }
    });

    return balance === 0;
}

function walkBalanced(
    text: string,
    start: number,
    end: number,
    onChar: (char: string) => void,
): void {
    let inLineComment = false;
    let inBlockComment = false;
    let inString = false;
    let stringQuote = '';

    for (let i = start; i < end; i += 1) {
        const char = text[i];
        const next = i + 1 < text.length ? text[i + 1] : '';

        if (inLineComment) {
            if (char === '\n') {
                inLineComment = false;
            }
            continue;
        }

        if (inBlockComment) {
            if (char === '*' && next === '/') {
                inBlockComment = false;
                i += 1;
            }
            continue;
        }

        if (inString) {
            if (char === '\\') {
                i += 1;
                continue;
            }
            if (char === stringQuote) {
                inString = false;
            }
            continue;
        }

        if (char === '/' && next === '/') {
            inLineComment = true;
            i += 1;
            continue;
        }
        if (char === '/' && next === '*') {
            inBlockComment = true;
            i += 1;
            continue;
        }
        if (char === '"' || char === "'") {
            inString = true;
            stringQuote = char;
            continue;
        }

        onChar(char);
    }
}
