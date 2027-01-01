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
					issueFields(first: 100) {
						nodes { ... on IssueFieldText { id name } }
						pageInfo { hasNextPage }
					}
				}
			}
		}
	}
`;

const versionMutation = `
	mutation($issueId: ID!, $fieldId: ID!, $version: String!) {
		setIssueFieldValue(input: {
			issueId: $issueId
			issueFields: [{ fieldId: $fieldId, textValue: $version }]
		}) {
			issue { id }
			issueFieldValues {
				... on IssueFieldTextValue { value }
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

	const response = JSON.parse(execFileSync('gh', args, { encoding: 'utf8' }));

	if (response.errors?.length) {
		throw new Error(`GitHub GraphQL request failed: ${JSON.stringify(response.errors)}`);
	}

	return response;
}

if (input) {
	try {
		if (!/^v\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$/.test(version || '')) {
			throw new Error(`Invalid release version: ${version}`);
		}

		const releaseVersion = version.slice(1);
		const lines = input.replace(/\]( |\r?\n)\[/gim, '];[').split(';');

		for (const line of lines) {
			const [ gid, issueId, issueTypes, labels ] = JSON.parse(line);
			console.log(gid, issueId, issueTypes, labels);

			const response = graphql(statusQuery, [ `issueId=${gid}` ]);
			const statuses = response.data?.node?.repository?.planningStatuses;
			const status = statuses?.nodes?.find(item => item.name.toLowerCase() === 'in progress');
			const fields = response.data?.node?.repository?.issueFields;
			const versionField = fields?.nodes?.find(item => item.name?.toLowerCase() === 'version');

			if (!status) {
				throw new Error(`Could not find the In progress status for issue ${issueId}${statuses?.pageInfo?.hasNextPage ? ' in the first 100 statuses' : ''}`);
			}

			if (!versionField) {
				throw new Error(`Could not find the Version text field for issue ${issueId}${fields?.pageInfo?.hasNextPage ? ' in the first 100 fields' : ''}`);
			}

			const result = graphql(versionMutation, [
				`issueId=${gid}`,
				`fieldId=${versionField.id}`,
				`version=${releaseVersion}`
			]).data?.setIssueFieldValue;

			if (result?.issue?.id !== gid || !result.issueFieldValues?.some(field => field.value === releaseVersion)) {
				throw new Error(`Could not set the Version field for issue ${issueId}`);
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
