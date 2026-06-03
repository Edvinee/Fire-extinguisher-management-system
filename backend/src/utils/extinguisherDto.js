export function toExtinguisherResponse(ext) {
  return {
    id: ext.id,
    serialNumber: ext.serialNumber,
    location: ext.location,
    type: ext.type,
    size: ext.size,
    installationDate: ext.installationDate,
    expiryDate: ext.expiryDate,
    status: ext.status,
    createdAt: ext.createdAt,
    updatedAt: ext.updatedAt,
  };
}
