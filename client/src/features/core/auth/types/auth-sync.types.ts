export type AuthSyncEvent =
  | {
      readonly type: "login";

      readonly sessionId: string;
    }
  | {
      readonly type: "logout";

      readonly sessionId: string;
    }
  | {
      readonly type: "logout-all";

      readonly userId: string;
    }
  | {
      readonly type: "password-reset";
    }
  | {
      readonly type: "password-changed";

      readonly sessionId: string;
    };

export type AuthSyncMessage = AuthSyncEvent & {
  readonly version: 1;
};

export type AuthSyncListener = (event: AuthSyncEvent) => void;
