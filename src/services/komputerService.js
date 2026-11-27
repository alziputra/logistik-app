import { fetchCollectionData, addDocumentData, updateDocumentData, deleteDocumentData, importCollectionCSV, batchUpsertDocuments } from './firestoreHelper';

const PATHS = [
  'logistik/devices/computers',
  { parentCol: 'logistik', parentDoc: 'devices', subCol: 'computers' }
];

export const getKomputer = async () => {
  const rawItems = await fetchCollectionData(PATHS);

  return rawItems.map((item) => {
    const v = item.penyedia || item.vendor || item.nama_vendor || item.vendorNama || "";
    return {
      ...item,
      idOutlet: item.idOutlet || item.id_outlet || item.kodeOutlet || item.kode_outlet || item["Kode Outlet"] || item["Outlet Id"] || "",
      outlet: item.outlet || item.nama_outlet || item["Nama Outlet"] || item.lokasi || item.cabang || "",
      username: item.username || item.user || "",
      hostname: item.hostname || item.host || "",
      produk: item.produk || item.namaUnit || item.nama || item.model || item["Product Hardware"] || "",
      sn: item.sn || item.serialNumber || item.no_sn || item.serial_number || item["Serial Number"] || "",
      no_spk: item.no_spk || item.spk || item.spkNo || item["SPK"] || "",
      tanggalMulai: item.tanggalMulai || item.tanggal_mulai || item["Awal Sewa"] || "",
      tanggalSelesai: item.tanggalSelesai || item.tanggal_selesai || item["Akhir Sewa"] || "",
      ipAddress: item.ipAddress || item.ip_address || item.ip || item["Ip Address"] || item["IP Address"] || "",
      macAddress: item.macAddress || item.mac_address || item.mac || item["Mac"] || item["MAC Address"] || "",
      ram: item.ram || item.memory || item.physicalMemory || item.physical_memory || item["Physical Memory"] || "",
      cpu: item.cpu || item.processor || item["CPU"] || "",
      storage: item.storage || item.harddisk || item.ssd || item.physicalDisk || item.physical_disk || item["Physical Disk"] || "",
      os: item.os || item.osName || item.os_name || item.operating_system || item["OS Name"] || "",
      osVersion: item.osVersion || item.os_version || item["OS Version"] || "",
      lastUpdate: item.lastUpdate || item.last_update || item["Last Update"] || "",
      timeUpdate: item.timeUpdate || item.time_update || item["Time Update"] || "",
      penyedia: v,
      vendor: v,
      status: item.status || "Sewa Berjalan",
    };
  });
};

export const addKomputer = async (formData) => {
  const v = formData.penyedia || formData.vendor || formData.nama_vendor || formData.vendorNama || "-";
  const payload = {
    ...formData,
    idOutlet: formData.idOutlet || formData.id_outlet || "",
    outlet: formData.outlet || formData.nama_outlet || "",
    username: formData.username || "",
    hostname: formData.hostname || "",
    produk: formData.produk || formData.namaUnit || formData.nama || "",
    sn: formData.sn || formData.serialNumber || "",
    no_spk: formData.no_spk || formData.spk || formData.spkNo || "",
    penyedia: v,
    vendor: v,
    tanggalMulai: formData.tanggalMulai || formData.tanggal_mulai || "",
    tanggalSelesai: formData.tanggalSelesai || formData.tanggal_selesai || "",
    ipAddress: formData.ipAddress || formData.ip_address || "",
    macAddress: formData.macAddress || formData.mac || "",
    ram: formData.ram || formData.memory || "",
    cpu: formData.cpu || formData.processor || "",
    storage: formData.storage || formData.harddisk || "",
    os: formData.os || formData.osName || "",
    osVersion: formData.osVersion || "",
    lastUpdate: formData.lastUpdate || new Date().toISOString().slice(0, 10),
    timeUpdate: formData.timeUpdate || new Date().toTimeString().slice(0, 8),
    kondisi: formData.kondisi || "BAIK",
    status: formData.status || "Sewa Berjalan",
  };
  return addDocumentData(PATHS[0], payload);
};

export const updateKomputer = async (id, formData) => {
  const v = formData.penyedia || formData.vendor || formData.nama_vendor || formData.vendorNama || "-";
  const payload = {
    ...formData,
    idOutlet: formData.idOutlet || formData.id_outlet || "",
    outlet: formData.outlet || formData.nama_outlet || "",
    username: formData.username || "",
    hostname: formData.hostname || "",
    produk: formData.produk || formData.namaUnit || formData.nama || "",
    sn: formData.sn || formData.serialNumber || "",
    no_spk: formData.no_spk || formData.spk || formData.spkNo || "",
    penyedia: v,
    vendor: v,
    tanggalMulai: formData.tanggalMulai || formData.tanggal_mulai || "",
    tanggalSelesai: formData.tanggalSelesai || formData.tanggal_selesai || "",
    ipAddress: formData.ipAddress || formData.ip_address || "",
    macAddress: formData.macAddress || formData.mac || "",
    ram: formData.ram || formData.memory || "",
    cpu: formData.cpu || formData.processor || "",
    storage: formData.storage || formData.harddisk || "",
    os: formData.os || formData.osName || "",
    osVersion: formData.osVersion || "",
    lastUpdate: formData.lastUpdate || new Date().toISOString().slice(0, 10),
    timeUpdate: formData.timeUpdate || new Date().toTimeString().slice(0, 8),
    kondisi: formData.kondisi || "BAIK",
    status: formData.status || "Sewa Berjalan",
  };
  return updateDocumentData(PATHS[0], id, payload);
};

export const syncKomputerWithBarang = async (previousBarang, updatedBarang, computers = []) => {
  const previousName = String(previousBarang?.nama || "").trim().toLocaleLowerCase();
  if (!previousBarang?.id || !previousName || !Array.isArray(computers)) return 0;

  const relatedComputers = computers.filter((computer) => {
    const linkedBarangId = computer.inventoryId || computer.barangId || computer.idBarang;
    if (linkedBarangId) return String(linkedBarangId) === String(previousBarang.id);

    return [computer.produk, computer.namaUnit, computer.nama, computer.nama_barang].some(
      (name) => String(name || "").trim().toLocaleLowerCase() === previousName
    );
  });

  await Promise.all(
    relatedComputers.map((computer) => {
      if (!computer.id) {
        throw new Error("Data komputer terkait tidak memiliki ID.");
      }

      const vendor = updatedBarang.vendor_nama || "-";
      return updateKomputer(computer.id, {
        ...computer,
        produk: updatedBarang.nama,
        namaUnit: updatedBarang.nama,
        penyedia: vendor,
        vendor,
        no_spk: updatedBarang.no_spk || "",
        tanggalMulai: updatedBarang.tanggal_mulai || "",
        tanggalSelesai: updatedBarang.tanggal_selesai || "",
        status: updatedBarang.status || computer.status,
      });
    })
  );

  return relatedComputers.length;
};

export const deleteKomputer = async (id) => {
  return deleteDocumentData(PATHS[0], id);
};

export const importKomputerCSV = async (rows) => {
  return importCollectionCSV(addKomputer, rows);
};

export const batchUpsertKomputer = async (items) => {
  return batchUpsertDocuments(PATHS[0], items);
};
