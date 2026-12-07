const { exec } = require('node:child_process');

// get args
const args = process.argv;
let [,, version, input, f ] = args;
console.log(version, input, f);

// no input given
if (!input) {
	process.exitCode = 0;
}

// exec callback
const execFn = (error, stdout, stderr) => {
	if (error) {
		console.error(`exec error: ${error}`);
		process.exitCode = 1;
		return;
	}
	
	console.log(`stdout: ${stdout}`);
	console.error(`stderr: ${stderr}`);
}

if (input) try {
	// parse fields
	/*
	const fields = JSON.parse(f);
	const released = version.indexOf('-') !== -1 ? version.substr(0, version.indexOf('-')) : version;
	const v = fields.find(f => f.name === released);
	*/
	
	// parse issues
	input = input.replace(/\]( |\n)\[/gim, '];[').split(';');
	input.forEach(line => {
		const [ gid, issueId, issueType, labels ] = JSON.parse(line);
		console.log(gid, issueId, issueType, labels);
		
		// comment for BUG (default)
		let comment = 'Die Version `' + version + '` sollte den Fehler beheben - bitte einmal prüfen. Sofern es behoben ist, gerne das Issue schließen.<br /><hr />The version `' + version + '` should fix the bug - please verify. If the bug has been solved, you may close the issue.';
		
		// comment for FEATURE REQUEST
		if (issueType.toLowerCase() === "feature") {
			comment = 'Dieser Feature Request wurde mit `' + version + '` implementiert. Bitte bestätigen und auf Fehler prüfen. Wenn alles in Ordnung ist, gerne das Issue schließen.<br /><hr />This feature request has been implemented with `' + version + '`. Please verify and test the feature for any bugs. If everything works as expected, you may close the issue.';
		}
		
		// add comment
		exec("gh api graphql -F issueId='" + gid + "' -F comment='" + comment + "' -f query=' \
			mutation UpdateIssue_AddComment($issueId: ID!, $comment: String!) { \
				addComment(input: { \
					body: $comment \
					subjectId: $issueId \
				}) { \
					clientMutationId \
					subject { id } \
				} \
			}'", execFn);

		// change issue status
		exec("gh api graphql -F issueId='" + gid + "' -f status='IN_PROGRESS' -f query=' \
			mutation($issueId: ID!, $status: IssueStatus!) { \
				setIssueStatus(input: { \
					issueId: $issueId, \
					status: $status \
				}) { \
					issue { \
						id \
						status { \
							name \
						} \
					} \
				} \
			}'", execFn);
	});
}
catch (error) {
	console.log(error, input);
}
