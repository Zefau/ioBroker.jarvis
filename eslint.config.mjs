import js from '@eslint/js';
import globals from 'globals';

export default [
	{
		ignores: [
			'.dev-server/**',
			'admin/**/*.min.js',
			'admin/lib/**',
			'docs/**',
			'jarvis.min.js',
			'www/**'
		]
	},
	js.configs.recommended,
	{
		files: [ '**/*.js' ],
		languageOptions: {
			sourceType: 'commonjs',
			globals: globals.node
		},
		rules: {
			'no-constant-condition': 'off',
			'no-empty': [ 'error', { allowEmptyCatch: true } ],
			'no-unused-vars': 'off'
		}
	},
	{
		files: [ 'test/**/*.js' ],
		languageOptions: {
			globals: globals.mocha
		}
	},
	{
		files: [ 'admin/**/*.js' ],
		languageOptions: {
			globals: globals.browser
		}
	},
	{
		files: [ 'lib/jarvis.converter.v3.js' ],
		rules: {
			'no-undef': 'off'
		}
	}
];
