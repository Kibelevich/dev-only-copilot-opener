import * as vscode from 'vscode';

export function activate(ctx: vscode.ExtensionContext) {
	ctx.subscriptions.push(vscode.commands.registerCommand('devOnlyCopilot.openChat', async () => {
		const config = vscode.workspace.getConfiguration(); const preface = (config.get('devOnlyCopilot.preface') as string) ?? ''; const appendSelection = config.get('devOnlyCopilot.appendSelection') ?? true;

		// אסוף בחירה מהעורך (אופציונלי)
		let selectionText = '';
		const editor = vscode.window.activeTextEditor;
		if (appendSelection && editor && !editor.selection.isEmpty) {
			selectionText = editor.document.getText(editor.selection);
		}

		// שאל את המשתמש על שאלה (אופציונלי)
		const userQuestion = await vscode.window.showInputBox({
			prompt: 'השאלה שלך (אופציונלי):',
			placeHolder: 'מה תרצה לשאול את Copilot?',
			ignoreFocusOut: true
		});

		const parts: string[] = [preface];
		if (userQuestion && userQuestion.trim().length > 0) {
			parts.push(`השאלה: ${userQuestion.trim()}`);
		}
		if (selectionText) {
			parts.push('הקשר נבחר מהעורך:\n```\n' + truncate(selectionText, 6000) + '\n```');
		}
		const query = parts.join('\n\n');

		// ניסיון לפתוח את תצוגת ה-Chat עם טקסט ממולא (תמיכה בארגומנטים עשויה להשתנות בין גרסאות)
		const args: any = { query, allowEditing: true };
		const opened = await tryOpenChatWithQuery(args);

		if (!opened) {
			// נפילה לאחור: פתיחת הצ'אט + העתקה ללוח
			await vscode.commands.executeCommand('workbench.action.chat.open').then(() => { }, () => { });
			await vscode.env.clipboard.writeText(query);
			vscode.window.showInformationMessage('הטקסט עם ההנחיה הועתק ללוח. הדביקו אותו בשדה הצ׳אט.', 'הדבק עכשיו').then(async choice => {
				if (choice === 'הדבק עכשיו') {
					// אין API להדבקה ישירה לתיבת הצ׳אט; הפקודה רק מבטיחה שהתצוגה פתוחה.
					await vscode.commands.executeCommand('workbench.action.chat.open').then(() => { }, () => { });
				}
			});
		}
	}));
}

function truncate(s: string, max: number): string { if (s.length <= max) return s; return s.slice(0, max) + '\n... [נקטע]'; }

async function tryOpenChatWithQuery(args: any): Promise<boolean> {
	try {
		await vscode.commands.executeCommand('workbench.action.chat.open', args);
		return true;
	} catch {
		return false;
	}
}

export function deactivate() { }