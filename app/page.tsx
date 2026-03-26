export default function Home() {
  return (
    <div className="min-h-screen grid place-items-center bg-muted/30 p-6">
      <div className="w-full max-w-xl rounded-2xl border bg-background p-8 shadow-sm">
        <div className="text-sm text-muted-foreground">BulkMail</div>
        <h1 className="mt-2 text-2xl font-semibold">Bulk email sender</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Compose rich emails, select recipients, and send via queued SMTP with unsubscribe
          and open tracking.
        </p>
        <div className="mt-6 flex gap-2">
          <a
            href="/login"
            className="inline-flex h-9 items-center justify-center rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground"
          >
            Sign in
          </a>
          <a
            href="/dashboard"
            className="inline-flex h-9 items-center justify-center rounded-lg border bg-background px-4 text-sm font-medium"
          >
            Go to dashboard
          </a>
        </div>
      </div>
    </div>
  );
}
