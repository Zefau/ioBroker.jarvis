const { execFileSync } = require('node:child_process');

const [,, version, input ] = process.argv;

const statusQuery = `
	query($issueId: ID!) {
		node(id: $issueId) {
			... on Issue {
				repository {
					planningStatuses(first: 100) {
						nodes { id name }
						pageInfo { hasNextPage }
					}
				}
			}
		}
	}
`;

const commentMutation = `
	mutation($issueId: ID!, $comment: String!) {
		addComment(input: { body: $comment, subjectId: $issueId }) {
			subject { id }
		}
	}
`;

const statusMutation = `
	mutation($issueId: ID!, $statusId: ID!) {
		setIssueStatus(input: { issueId: $issueId, statusId: $statusId }) {
			issue { id status { name } }
		}
	}
`;

/**
 * Runs a GraphQL operation through the authenticated GitHub CLI.
 * @param {string} query GraphQL operation.
 * @param {string[]} fields GraphQL variables formatted as name=value.
 * @returns {object} Parsed GraphQL response.
 */
function graphql(query, fields) {
	const args = [ 'api', 'graphql', '-H', 'X-Github-Next-Global-ID: 1', '-f', `query=${query}` ];
	fields.forEach(field => args.push('-f', field));

	return JSON.parse(execFileSync('gh', args, { encoding: 'utf8' }));
}

if (input) {
	try {
		const lines = input.replace(/\]( |\r?\n)\[/gim, '];[').split(';');

		for (const line of lines) {
			const [ gid, issueId, issueTypes, labels ] = JSON.parse(line);
			console.log(gid, issueId, issueTypes, labels);

			const response = graphql(statusQuery, [ `issueId=${gid}` ]);
			const statuses = response.data?.node?.repository?.planningStatuses;
			const status = statuses?.nodes?.find(item => item.name.toLowerCase() === 'in progress');

			if (!status) {
				throw new Error(`Could not find the In progress status for issue ${issueId}${statuses?.pageInfo?.hasNextPage ? ' in the first 100 statuses' : ''}`);
			}

			let comment = 'Die Version `' + version + '` sollte den Fehler beheben - bitte einmal prüfen. Sofern es behoben ist, gerne das Issue schließen.<br /><br />Hinsichtlich der Anwendung ggf. die Dokumentation via https://zefau.github.io/ioBroker.jarvis/de/ aufrufen.<br /><hr />The version `' + version + '` should fix the bug - please verify. If the bug has been solved, you may close the issue.<br /><br />For application usage, refer to the documentation at https://zefau.github.io/ioBroker.jarvis/en/.';

			if (issueTypes.some(type => type.toLowerCase() === 'feature')) {
				comment = 'Dieser Feature Request wurde mit `' + version + '` implementiert. Bitte bestätigen und auf Fehler prüfen. Wenn alles in Ordnung ist, gerne das Issue schließen.<br /><br />Hinsichtlich der Anwendung ggf. die Dokumentation via https://zefau.github.io/ioBroker.jarvis/de/ aufrufen.<br /><hr />This feature request has been implemented with `' + version + '`. Please verify and test the feature for any bugs. If everything works as expected, you may close the issue.<br /><br />For application usage, refer to the documentation at https://zefau.github.io/ioBroker.jarvis/en/.';
			}

			graphql(commentMutation, [ `issueId=${gid}`, `comment=${comment}` ]);
			graphql(statusMutation, [ `issueId=${gid}`, `statusId=${status.id}` ]);
		}
	}
	catch (error) {
		console.error('Failed to process issues:', error);
		process.exitCode = 1;
	}
}
