import { type RouteConfig, index, route } from "@react-router/dev/routes";

export default [
  index("routes/home.tsx"),
  route("auth/login", "routes/pages/LoginPage.tsx"),
  route("auth/register", "routes/pages/RegisterPage.tsx"),
  route("profile/:_id", "routes/pages/ProfilePage.tsx"),
  route("blog/:_id", "routes/pages/BlogArticle.tsx"),
  route("create", "routes/pages/QuillBoard.tsx"),
  route("blog/edit/:_id", "routes/pages/EditQuillBoard.tsx"),
  route("category/:_id", "routes/pages/Category.tsx"),
  route("topics", "routes/pages/Topics.tsx"),
  route("edit-profile", "routes/pages/EditProfile.tsx"),
] satisfies RouteConfig;
