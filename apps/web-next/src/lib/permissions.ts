/**
 * The role map, from the shared contracts package.
 *
 * One copy for the API and the dashboard: a permission added for one of them is a permission both
 * enforce, and a screen cannot offer an action the API refuses.
 */
export { PERMISSIONS, can } from "@ms-realestate/contracts";
export type { Permission } from "@ms-realestate/contracts";
