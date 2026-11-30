import { readdir, readFile } from 'node:fs/promises';
import { join, relative } from 'node:path';
import { buildSchema, parse, validate } from 'graphql';

const root = process.cwd();
const sdlPath = join(root, 'contracts', 'schema.graphql');
const graphqlDirectory = join(root, 'src', 'graphql');
const schema = buildSchema(await readFile(sdlPath, 'utf8'));
const files = (await readdir(graphqlDirectory)).filter((name) => name.endsWith('.ts'));

let errors = 0;
for (const fileName of files) {
  const filePath = join(graphqlDirectory, fileName);
  const source = await readFile(filePath, 'utf8');
  const documents = [...source.matchAll(/gql`([\s\S]*?)`/g)];

  for (const [index, match] of documents.entries()) {
    const document = parse(match[1]);
    const documentErrors = validate(schema, document);
    if (documentErrors.length) {
      errors += documentErrors.length;
      console.error(`${relative(root, filePath)} document ${index + 1}:`);
      for (const error of documentErrors) console.error(`  - ${error.message}`);
    }
  }
}

if (errors) {
  process.exitCode = 1;
} else {
  console.log(`Validated ${files.length} GraphQL documents against contracts/schema.graphql.`);
}
