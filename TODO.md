# TODO List for User Authentication and UI Changes

## Tasks to Complete
- [x] Modify App.jsx to conditionally render Navbar and Footer only when the user is not logged in.
- [x] Update Login.jsx to redirect to "/" (home page) after successful login instead of "/profile".
- [x] Update Signup.jsx to redirect to "/" (home page) after successful signup instead of "/login".
- [x] Ensure Cart.jsx handles auto-login by checking authentication state and proceeding without additional login prompts if the user is already logged in.

## Followup Steps
- [x] Test the login and signup flows to ensure header and footer are removed and redirection to home page works.
- [x] Verify that the cart section auto-logs in users without separate login prompts.
- [x] Check for any edge cases, such as token expiration or logout scenarios.
