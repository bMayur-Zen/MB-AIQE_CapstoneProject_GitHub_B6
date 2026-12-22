import { test, expect } from '@playwright/test';
import { randomUUID } from 'node:crypto';
import { env } from '../../config/env.js';
import {
  ApiPathSegment,
  AuthorizationScheme,
  EnvironmentVariable,
  GitHubMediaType,
  HttpHeader,
  HttpStatus,
} from '../../config/enums.js';

const apiUrl = (path: string) => new URL(path, env.githubApiUrl).toString();

test('GitHub Repository CRUD API Test', async ({ request }) => {
  test.skip(
    !env.enableWriteTests,
    `Set ${EnvironmentVariable.GitHubEnableWriteTests}=true to run this write-capable test.`,
  );

  const token = env.githubToken;

  if (!token) {
    throw new Error(`${EnvironmentVariable.GitHubToken} is not configured`);
  }

  const headers = {
    [HttpHeader.Accept]: GitHubMediaType.Json,
    [HttpHeader.Authorization]: `${AuthorizationScheme.Bearer} ${token}`,
  };

  const repoName = `pw-api-test-${randomUUID()}`;
  let repoPath: string | undefined;
  let repoId: number | undefined;

  try {

    // STEP 1: CREATE REPOSITORY

    console.log('Creating GitHub repository...');

    const createResponse = await request.post(
      apiUrl(`/${ApiPathSegment.User}/${ApiPathSegment.Repositories}`),
      {
        headers,
        data: {
          name: repoName,
          description: 'Repository created by Playwright API',
          private: true,
          auto_init: true
        }
      },
    );

    // Capture created repository for safe cleanup.
    if (createResponse.status() === HttpStatus.Created) {
      const createdRepo = await createResponse.json();

      repoPath = apiUrl(`/${ApiPathSegment.Repositories}/${createdRepo.full_name}`);
      repoId = createdRepo.id;

      expect(createdRepo.name).toBe(repoName);
      expect(createdRepo.private).toBe(true);
    }

    expect(createResponse.status()).toBe(HttpStatus.Created);

    console.log(`Repository created: ${repoName}`);

    // STEP 2: READ REPOSITORY

    const getResponse = await request.get(repoPath!, {
      headers
    });

    expect(getResponse.status()).toBe(HttpStatus.Ok);

    const repoDetails = await getResponse.json();

    expect(repoDetails.name).toBe(repoName);
    expect(repoDetails.id).toBe(repoId);

    console.log('Repository GET validation passed');

    // STEP 3: UPDATE REPOSITORY

    console.log('Updating repository...');

    const updatedDescription =
      'Updated using Playwright TypeScript automation';

    const updateResponse = await request.patch(repoPath!, {
      headers,
      data: {
        description: updatedDescription,
        has_issues: false
      }
    });

    expect(updateResponse.status()).toBe(HttpStatus.Ok);

    const updatedRepo = await updateResponse.json();

    expect(updatedRepo.description).toBe(updatedDescription);
    expect(updatedRepo.has_issues).toBe(false);

    console.log('Repository updated successfully');

    // STEP 4: VERIFY UPDATED DETAILS

    const verifyResponse = await request.get(repoPath!, {
      headers
    });

    expect(verifyResponse.status()).toBe(HttpStatus.Ok);

    const verifiedRepo = await verifyResponse.json();

    expect(verifiedRepo.description).toBe(updatedDescription);
    expect(verifiedRepo.has_issues).toBe(false);

    console.log('Repository update verified');

  } finally {

    // STEP 5: DELETE REPOSITORY
    // Cleanup only the repository created by this test.

    if (repoPath && repoId !== undefined) {

      console.log('Deleting test repository...');

      // Verify identity before deletion.
      const currentResponse = await request.get(repoPath, {
        headers
      });

      if (currentResponse.status() !== HttpStatus.Ok) {
        throw new Error(
          `Cannot verify repository before cleanup: ${currentResponse.status()}`
        );
      }

      const currentRepo = await currentResponse.json();

      if (
        currentRepo.id !== repoId ||
        currentRepo.name !== repoName
      ) {
        throw new Error('Repository identity mismatch. Deletion aborted.');
      }

      const deleteResponse = await request.delete(repoPath, {
        headers
      });

      expect(deleteResponse.status()).toBe(HttpStatus.NoContent);

      console.log('Repository deleted successfully');

      // STEP 6: VERIFY DELETION

      const deletedRepoResponse = await request.get(repoPath, {
        headers
      });

      expect(deletedRepoResponse.status()).toBe(HttpStatus.NotFound);

      console.log('Repository deletion verified');
    }
  }
});