import { Route, Routes } from "react-router";
import HomeScreen from "./screens/HomeScreen";
import ItemDetailScreen from "./screens/ItemDetailScreen";
import { lazy, Suspense } from "react";
import { Delayed, ScreenSkeleton } from "./ui/skeletons";

const ItemFormScreen = lazy(() => import("./screens/ItemFormScreen"));
const GeneratorScreen = lazy(() => import("./screens/GeneratorScreen"));
const SettingsScreen = lazy(() => import("./screens/SettingsScreen"));
const NeverSaveScreen = lazy(() => import("./screens/NeverSaveScreen"));
const ChangePasswordScreen = lazy(
    () => import("./screens/ChangePasswordScreen"),
);
const IconLabScreen = lazy(() => import("./screens/IconLabScreen"));

export default function AppRoutes() {
    return (
        <div className="screen-root h-full">
            <Suspense
                fallback={
                    <Delayed ms={100}>
                        <ScreenSkeleton />
                    </Delayed>
                }>
                <Routes>
                    <Route path="/" element={<HomeScreen />} />
                    <Route path="*" element={<HomeScreen />} />
                    <Route path="/item/:id" element={<ItemDetailScreen />} />
                    <Route path="/new" element={<ItemFormScreen />} />
                    <Route path="/edit/:id" element={<ItemFormScreen />} />
                    <Route path="/generator" element={<GeneratorScreen />} />
                    <Route path="/settings" element={<SettingsScreen />} />
                    <Route path="/never-save" element={<NeverSaveScreen />} />
                    <Route
                        path="/change-password"
                        element={<ChangePasswordScreen />}
                    />
                    <Route path="/icon-lab" element={<IconLabScreen />} />
                </Routes>
            </Suspense>
        </div>
    );
}
