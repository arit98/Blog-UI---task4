import type { Route } from "./+types/home";
import Banner from "./pages/Banner";
import BlogList from "./pages/BlogList";
import FloatingButton from "~/Components/FloatingButton";

export function meta({ }: Route.MetaArgs) {
  return [
    { title: "Blog Application" },
    { name: "description", content: "Welcome to Blog Application!" },
  ];
}

export default function Home() {
  return (
    <div className="flex flex-col gap-4">
      <Banner />
      <hr className="w-full max-w-[1390px] mx-auto border-gray-200 dark:border-[#34343493]" />
      <BlogList />
      <FloatingButton />
    </div>
  );
}
