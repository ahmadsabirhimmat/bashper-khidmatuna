import { createElement, useCallback, useState } from "react";
import * as ReactNative from "react-native";
import type { ColorValue } from "react-native";

// Options for building a RefreshControl with tint color and refresh handlers.
type PullRefreshOptions = {
  refreshing: boolean;
  onRefresh: () => void;
  color: ColorValue;
};

/**
 * Build a RefreshControl without JSX.
 * NativeWind's jsx runtime crashes on <RefreshControl /> ("Property 'RefreshControl' doesn't exist").
 */
export function pullRefreshControl({ refreshing, onRefresh, color }: PullRefreshOptions) {
  // RefreshControl constructor from react-native, used via createElement to avoid JSX.
  const Control = ReactNative.RefreshControl;
  if (typeof Control !== "function" && typeof Control !== "object") {
    return undefined;
  }
  return createElement(Control, {
    refreshing,
    onRefresh,
    tintColor: color,
    colors: [String(color)],
  });
}

// Hook that tracks pull-to-refresh state while running an async reload callback.
export function usePullToRefresh(reload: () => Promise<unknown> | void) {
  // Whether the RefreshControl spinner should be visible.
  const [refreshing, setRefreshing] = useState(false);

  // Invokes reload and clears the refreshing flag when it settles.
  const onRefresh = useCallback(() => {
    setRefreshing(true);
    Promise.resolve(reload()).finally(() => {
      setRefreshing(false);
    });
  }, [reload]);

  return { refreshing, onRefresh };
}
