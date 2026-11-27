import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { INITIAL_TABS, VIEW_TITLES } from "../constants/tabConfig";

export function useTabs() {
  const location = useLocation();
  const navigate = useNavigate();
  const [tabs, setTabs]           = useState(INITIAL_TABS);
  const [activeTab, setActiveTab] = useState("dashboard");

  useEffect(() => {
    const routeSegment = location.pathname.split("/").filter(Boolean)[0];
    let routeView = "dashboard";

    if (routeSegment) {
      try {
        routeView = decodeURIComponent(routeSegment);
      } catch {
        routeView = "dashboard";
      }
    }

    setActiveTab(routeView);
    if (routeView !== "dashboard") {
      setTabs((prev) => {
        if (prev.some((tab) => tab.id === routeView)) return prev;
        return [...prev, { id: routeView, title: VIEW_TITLES[routeView] || routeView }];
      });
    }
  }, [location.pathname]);

  const navigateToView = (viewId) => {
    navigate(viewId === "dashboard" ? "/dashboard" : `/${encodeURIComponent(viewId)}`);
  };

  const handleSetView = (viewId) => {
    const isOpen = tabs.some((t) => t.id === viewId);
    if (!isOpen) {
      setTabs((prev) => [
        ...prev,
        { id: viewId, title: VIEW_TITLES[viewId] || viewId },
      ]);
    }
    setActiveTab(viewId);
    navigateToView(viewId);
  };

  const setActiveTabAndRoute = (tabId) => {
    setActiveTab(tabId);
    navigateToView(tabId);
  };

  const closeTab = (tabId) => {
    const newTabs = tabs.filter((t) => t.id !== tabId);
    if (newTabs.length === 0) {
      setTabs([{ id: "dashboard", title: VIEW_TITLES.dashboard || "Dashboard" }]);
      setActiveTab("dashboard");
      navigate("/dashboard", { replace: true });
    } else {
      if (activeTab === tabId) {
        const nextTabId = newTabs[newTabs.length - 1].id;
        setActiveTab(nextTabId);
        navigateToView(nextTabId);
      }
      setTabs(newTabs);
    }
  };

  return { tabs, setTabs, activeTab, setActiveTab: setActiveTabAndRoute, handleSetView, closeTab };
}
