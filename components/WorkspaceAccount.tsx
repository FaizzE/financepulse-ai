"use client";

import Image from "next/image";
import { useState } from "react";
import { useClerk, useSession, useUser } from "@clerk/nextjs";
import Icon from "./Icon";

export interface WorkspaceUser {
  firstName: string | null;
  lastName: string | null;
  imageUrl: string;
  emailAddress: string | null;
  emailVerified: boolean;
  createdAt: number;
  lastActiveAt: number | null;
  lastSignInAt: number | null;
}

export function ProfilePicture({
  imageUrl,
  name,
  size = 40,
}: {
  imageUrl: string;
  name: string;
  size?: number;
}) {
  const [failed, setFailed] = useState(false);
  return (
    <span
      className="tracker-profile-picture"
      style={{ width: size, height: size }}
    >
      {imageUrl && !failed ? (
        <Image
          src={imageUrl}
          alt={name + "’s profile picture"}
          width={size}
          height={size}
          unoptimized
          onError={() => setFailed(true)}
        />
      ) : (
        <span role="img" aria-label={name + "’s profile picture"}>
          {name
            .trim()
            .split(/\s+/)
            .slice(0, 2)
            .map((part) => part[0])
            .join("")
            .toUpperCase() || "U"}
        </span>
      )}
    </span>
  );
}

export function useWorkspaceIdentity(initial: WorkspaceUser) {
  const { user } = useUser();
  return {
    name:
      user?.fullName ||
      [initial.firstName, initial.lastName].filter(Boolean).join(" ") ||
      "Your account",
    imageUrl: user?.imageUrl || initial.imageUrl,
    emailAddress: user
      ? user.primaryEmailAddress?.emailAddress || null
      : initial.emailAddress,
    emailVerified: user
      ? user.primaryEmailAddress?.verification?.status === "verified"
      : initial.emailVerified,
    createdAt: user?.createdAt?.getTime() ?? initial.createdAt,
    lastSignInAt: user
      ? (user.lastSignInAt?.getTime() ?? null)
      : initial.lastSignInAt,
  };
}

function timestamp(value: number | Date | null | undefined) {
  if (value == null) return "Not available";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "Not available"
    : date.toLocaleString("en-US", {
        dateStyle: "medium",
        timeStyle: "short",
        timeZone: "UTC",
      }) + " UTC";
}

export default function WorkspaceAccount({
  user: initial,
}: {
  user: WorkspaceUser;
}) {
  const identity = useWorkspaceIdentity(initial);
  const { user, isLoaded, isSignedIn } = useUser();
  const { session } = useSession();
  const { openUserProfile, signOut } = useClerk();
  const [leaving, setLeaving] = useState(false);
  const [error, setError] = useState("");
  const canManage = isLoaded && isSignedIn;
  const methods = [
    ...(user?.passwordEnabled ? ["Password"] : []),
    ...(user?.externalAccounts.map((account) => account.providerTitle()) || []),
    ...(user?.passkeys.length ? ["Passkey"] : []),
  ];
  async function leave() {
    if (!session || leaving) return;
    setLeaving(true);
    setError("");
    try {
      await signOut({ sessionId: session.id, redirectUrl: "/" });
    } catch {
      setLeaving(false);
      setError("We couldn’t sign you out. Please try again.");
    }
  }
  return (
    <div className="tracker-account-grid">
      <section
        className="tracker-panel tracker-profile-panel"
        aria-labelledby="profile-heading"
      >
        <div className="tracker-profile-identity">
          <ProfilePicture
            key={identity.imageUrl}
            imageUrl={identity.imageUrl}
            name={identity.name}
            size={80}
          />
          <div>
            <h2 id="profile-heading">{identity.name}</h2>
            <p>{identity.emailAddress || "No primary email address"}</p>
            {identity.emailAddress && (
              <span
                className={
                  "tracker-email-status " +
                  (identity.emailVerified ? "is-verified" : "")
                }
              >
                <Icon
                  name={identity.emailVerified ? "check" : "info"}
                  size={14}
                />
                {identity.emailVerified
                  ? "Email verified"
                  : "Email not verified"}
              </span>
            )}
          </div>
        </div>
        <button
          className="tracker-refresh"
          disabled={!canManage}
          onClick={() => openUserProfile()}
        >
          Edit profile & photo
        </button>
        <dl className="tracker-account-details">
          <div>
            <dt>Full name</dt>
            <dd>{identity.name}</dd>
          </div>
          <div>
            <dt>Primary email</dt>
            <dd>{identity.emailAddress || "Not set"}</dd>
          </div>
          <div>
            <dt>Member since</dt>
            <dd>
              {new Date(identity.createdAt).toLocaleDateString("en-US", {
                dateStyle: "long",
                timeZone: "UTC",
              })}
            </dd>
          </div>
        </dl>
      </section>
      <section className="tracker-panel" aria-labelledby="login-heading">
        <header className="tracker-panel-heading">
          <div>
            <h2 id="login-heading">Sign-in details</h2>
            <p>Your account activity and current session.</p>
          </div>
          <Icon name="lock" size={19} />
        </header>
        <dl className="tracker-account-details">
          <div>
            <dt>Last account sign-in</dt>
            <dd>{timestamp(identity.lastSignInAt)}</dd>
          </div>
          <div>
            <dt>Current session started</dt>
            <dd>{timestamp(session?.createdAt)}</dd>
          </div>
          <div>
            <dt>Current session last active</dt>
            <dd>{timestamp(session?.lastActiveAt)}</dd>
          </div>
          <div>
            <dt>Connected sign-in methods</dt>
            <dd>
              {methods.length
                ? [...new Set(methods)].join(", ")
                : "See account settings"}
            </dd>
          </div>
        </dl>
        <div className="tracker-security-settings">
          <h3>Account & security settings</h3>
          <p>
            Manage your email addresses, available sign-in methods, and active
            sessions.
          </p>
          <button
            className="tracker-refresh"
            disabled={!canManage}
            onClick={() => openUserProfile()}
          >
            <Icon name="lock" size={16} />
            Manage account & security
          </button>
        </div>
      </section>
      <section
        className="tracker-panel tracker-signout-panel"
        aria-labelledby="signout-heading"
      >
        <div>
          <h2 id="signout-heading">Sign out</h2>
          <p>End this session on this device.</p>
          {error && (
            <p className="tracker-record-error" role="alert">
              {error}
            </p>
          )}
        </div>
        <button
          className="tracker-signout"
          disabled={!canManage || !session || leaving}
          onClick={leave}
        >
          <Icon name="logout" size={17} />
          {leaving ? "Signing out…" : "Sign out"}
        </button>
      </section>
    </div>
  );
}
