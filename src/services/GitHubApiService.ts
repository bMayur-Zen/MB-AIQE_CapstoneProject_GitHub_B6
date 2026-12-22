import type { APIRequestContext, APIResponse } from "@playwright/test";
import { env } from "../../config/env.js";
import {
  ApiPathSegment,
  AuthorizationScheme,
  GitHubMediaType,
  HttpHeader,
} from "../../config/enums.js";

export class GitHubApiService {
  constructor(
    private readonly request: APIRequestContext,
    private readonly baseUrl: string = env.githubApiUrl,
  ) {}

  getRepository(owner: string, repository: string): Promise<APIResponse> {
    return this.request.get(
      this.endpoint(ApiPathSegment.Repositories, owner, repository),
      {
        headers: { [HttpHeader.Accept]: GitHubMediaType.Json },
      },
    );
  }

  listUserRepositories(username: string, perPage: number): Promise<APIResponse> {
    if (!Number.isInteger(perPage) || perPage < 1 || perPage > 100) {
      throw new Error("perPage must be an integer between 1 and 100.");
    }

    const url = new URL(
      this.endpoint(ApiPathSegment.Users, username, ApiPathSegment.Repositories),
    );
    url.searchParams.set("per_page", String(perPage));

    return this.request.get(url.toString(), {
      headers: { [HttpHeader.Accept]: GitHubMediaType.Json },
    });
  }

  getAuthenticatedUser(token: string): Promise<APIResponse> {
    return this.request.get(this.endpoint(ApiPathSegment.User), {
      headers: {
        [HttpHeader.Accept]: GitHubMediaType.Json,
        [HttpHeader.Authorization]: `${AuthorizationScheme.Bearer} ${token}`,
      },
    });
  }

  createPrivateRepository(name: string, token: string): Promise<APIResponse> {
    return this.request.post(
      this.endpoint(ApiPathSegment.User, ApiPathSegment.Repositories),
      {
        headers: {
          [HttpHeader.Accept]: GitHubMediaType.Json,
          [HttpHeader.Authorization]: `${AuthorizationScheme.Bearer} ${token}`,
        },
        data: { name, private: true, auto_init: true },
      },
    );
  }

  deleteRepository(owner: string, repository: string, token: string): Promise<APIResponse> {
    return this.request.delete(
      this.endpoint(ApiPathSegment.Repositories, owner, repository),
      {
        headers: {
          [HttpHeader.Accept]: GitHubMediaType.Json,
          [HttpHeader.Authorization]: `${AuthorizationScheme.Bearer} ${token}`,
        },
      },
    );
  }

  private endpoint(...segments: string[]): string {
    const path = segments.map((segment) => encodeURIComponent(segment)).join("/");
    return new URL(`/${path}`, this.baseUrl).toString();
  }
}
