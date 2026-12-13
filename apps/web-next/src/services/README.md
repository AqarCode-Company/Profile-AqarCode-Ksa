# Frontend services

Reserved for data-access modules when `apps/web` consumes the future versioned API.

The current portfolio renders static content, so there is no service layer and no mock client.
When real data is needed, add typed service modules here that call `@ms-realestate/contracts`;
route loaders and features should depend on those modules rather than on transport details.
