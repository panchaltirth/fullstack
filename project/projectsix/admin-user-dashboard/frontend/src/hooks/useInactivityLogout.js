import { useCallback, useEffect, useRef } from "react";

const INACTIVITY_TIMEOUT = 10 * 60 * 1000;
const ACTIVITY_THROTTLE = 30 * 1000;

const STORAGE_KEY = "admin-dashboard-last-activity";

const CHANNEL_NAME = "admin-dashboard-auth";

const EVENTS = {
  ACTIVITY: "AUTH_ACTIVITY",
  LOGOUT: "AUTH_LOGOUT",
  INACTIVITY_LOGOUT: "AUTH_INACTIVITY_LOGOUT",
};

function getLastActivity() {
  const value = localStorage.getItem(STORAGE_KEY);

  if (!value) {
    return Date.now();
  }

  const timestamp = Number(value);

  if (!Number.isFinite(timestamp) || timestamp <= 0) {
    return Date.now();
  }

  return timestamp;
}

function saveLastActivity(timestamp) {
  localStorage.setItem(STORAGE_KEY, String(timestamp));
}

function broadcastEvent(channel, type) {
  if (!channel) {
    return;
  }

  channel.postMessage({
    type,
    timestamp: Date.now(),
  });
}

function useInactivityLogout({ enabled, onLogout }) {
  const onLogoutRef = useRef(onLogout);

  const channelRef = useRef(null);

  const lastBroadcastRef = useRef(0);

  const logoutTriggeredRef = useRef(false);

  /**
   * Keep the callback current without forcing
   * the event listeners to be recreated.
   */
  useEffect(() => {
    onLogoutRef.current = onLogout;
  }, [onLogout]);

  const performLogout = useCallback(({ broadcast = true } = {}) => {
    if (logoutTriggeredRef.current) {
      return;
    }

    logoutTriggeredRef.current = true;

    if (broadcast) {
      broadcastEvent(channelRef.current, EVENTS.LOGOUT);
    }

    onLogoutRef.current();
  }, []);

  useEffect(() => {
    if (!enabled) {
      logoutTriggeredRef.current = false;

      return;
    }

    /**
     * Establish initial activity timestamp.
     */
    const now = Date.now();

    const existingActivity = getLastActivity();

    if (now - existingActivity >= INACTIVITY_TIMEOUT) {
      /**
       * Existing session has already been
       * inactive for 10 minutes.
       */
      performLogout();

      return;
    }

    /**
     * BroadcastChannel allows tabs/windows from
     * the same origin to communicate immediately.
     */
    let channel = null;

    if (typeof BroadcastChannel !== "undefined") {
      channel = new BroadcastChannel(CHANNEL_NAME);

      channelRef.current = channel;
    }

    /**
     * When this tab becomes active, update
     * the shared timestamp.
     */
    function registerActivity() {
      const currentTime = Date.now();

      /**
       * Avoid writing to localStorage and
       * broadcasting on every mouse movement.
       */
      if (currentTime - lastBroadcastRef.current < ACTIVITY_THROTTLE) {
        return;
      }

      lastBroadcastRef.current = currentTime;

      saveLastActivity(currentTime);

      broadcastEvent(channel, EVENTS.ACTIVITY);
    }

    const activityEvents = [
      "mousedown",
      "mousemove",
      "keydown",
      "scroll",
      "touchstart",
      "click",
    ];

    activityEvents.forEach((eventName) => {
      window.addEventListener(eventName, registerActivity, {
        passive: true,
      });
    });

    /**
     * Cross-tab localStorage changes.
     */
    function handleStorage(event) {
      if (event.key !== STORAGE_KEY) {
        return;
      }

      if (!event.newValue) {
        return;
      }

      const timestamp = Number(event.newValue);

      if (!Number.isFinite(timestamp)) {
        return;
      }

      /**
       * Another tab was active.
       *
       * We don't need to reset our own timer
       * manually because the interval below always
       * reads the shared timestamp.
       */
    }

    window.addEventListener("storage", handleStorage);

    /**
     * BroadcastChannel messages.
     */
    function handleChannelMessage(event) {
      const message = event.data;

      if (!message?.type) {
        return;
      }

      /**
       * Another tab had user activity.
       */
      if (message.type === EVENTS.ACTIVITY) {
        if (Number.isFinite(message.timestamp)) {
          saveLastActivity(message.timestamp);
        }

        return;
      }

      /**
       * Another tab explicitly logged out.
       */
      if (message.type === EVENTS.LOGOUT) {
        performLogout({
          broadcast: false,
        });

        return;
      }

      /**
       * Another tab logged out because of
       * inactivity.
       */
      if (message.type === EVENTS.INACTIVITY_LOGOUT) {
        performLogout({
          broadcast: false,
        });
      }
    }

    if (channel) {
      channel.addEventListener("message", handleChannelMessage);
    }

    /**
     * Check the shared inactivity timestamp.
     *
     * Checking once per second gives us a
     * predictable maximum delay.
     */
    const inactivityTimer = window.setInterval(() => {
      const lastActivity = getLastActivity();

      const inactiveFor = Date.now() - lastActivity;

      if (inactiveFor >= INACTIVITY_TIMEOUT) {
        /**
         * Tell other tabs that this was
         * specifically an inactivity logout.
         */
        broadcastEvent(channel, EVENTS.INACTIVITY_LOGOUT);

        performLogout({
          broadcast: false,
        });
      }
    }, 1000);

    /**
     * Cleanup.
     */
    return () => {
      window.clearInterval(inactivityTimer);

      activityEvents.forEach((eventName) => {
        window.removeEventListener(eventName, registerActivity);
      });

      window.removeEventListener("storage", handleStorage);

      if (channel) {
        channel.removeEventListener("message", handleChannelMessage);

        channel.close();
      }

      channelRef.current = null;
    };
  }, [enabled, performLogout]);

  /**
   * Reset the logout guard whenever authentication
   * is disabled and then enabled again.
   */
  useEffect(() => {
    if (!enabled) {
      logoutTriggeredRef.current = false;
    }
  }, [enabled]);
}

export default useInactivityLogout;
