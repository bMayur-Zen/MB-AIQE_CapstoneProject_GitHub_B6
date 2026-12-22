export enum EnvironmentVariable {
  GitHubBaseUrl = "GITHUB_BASE_URL",
  GitHubApiUrl = "GITHUB_API_URL",
  GitHubUsername = "GITHUB_USERNAME",
  GitHubToken = "GITHUB_TOKEN",
  GitHubStorageState = "GITHUB_STORAGE_STATE",
  GitHubEnableWriteTests = "GITHUB_ENABLE_WRITE_TESTS",
}

export enum ApiPathSegment {
  User = "user",
  Users = "users",
  Repositories = "repos",
}

export enum HttpHeader {
  Accept = "Accept",
  Authorization = "Authorization",
}

export enum GitHubMediaType {
  Json = "application/vnd.github+json",
}

export enum AuthorizationScheme {
  Bearer = "Bearer",
}

export enum HttpStatus {
  Ok = 200,
  Created = 201,
  NoContent = 204,
  NotFound = 404,
}