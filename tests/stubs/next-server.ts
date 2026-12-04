/**
 * Minimal stand-in for `next/server` for tests. NextResponse only needs the
 * `Response` contract plus the `json` helper used by the API routes.
 */
export class NextResponse extends Response {
  static json(body: unknown, init?: ResponseInit) {
    return new NextResponse(JSON.stringify(body), init);
  }
}

export class NextRequest extends Request {}
