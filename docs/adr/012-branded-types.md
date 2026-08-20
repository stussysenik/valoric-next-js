# Branded types for ID safety

All ID types (ProjectId, SourceId, BuildId, PipelineId, GenerationId, UserId, OrganizationId, ProductId, LicenseId, PurchaseId) are now branded types — `string & Brand` — preventing accidental substitution. You can't pass a `UserId` where a `ProjectId` is expected. This catches bugs at compile time that would otherwise be runtime errors or data corruption. Constructor functions (`createProjectId`, etc.) are the only way to create branded IDs.
