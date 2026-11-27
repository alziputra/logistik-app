import { fetchCollectionData, addDocumentData, updateDocumentData, deleteDocumentData, importCollectionCSV } from './firestoreHelper';

const PATHS = [
  'logistik/devices/printers',
  { parentCol: 'logistik', parentDoc: 'devices', subCol: 'printers' }
];

export const getPrinter = async () => {
  const rawItems = await fetchCollectionData(PATHS, [
    { id: 'pr-001', produk: 'Printer Laserjet Multi-Function', namaUnit: 'Printer Laserjet Multi-Function', sn: 'SN-PR-99812', serialNumber: 'SN-PR-99812', outlet: 'CP Medan Utama', status: 'Sewa Berjalan', vendor: 'PT PrintSolusi Prima', tanggalMulai: '2024-01-10', tanggalSelesai: '2026-01-10', spkNo: 'SPK/PRNT/2024/001' },
    { id: 'pr-002', produk: 'Printer Passbook BP-20', namaUnit: 'Printer Passbook BP-20', sn: 'SN-PB-54321', serialNumber: 'SN-PB-54321', outlet: 'CP Surabaya Barat', status: 'Sewa Berjalan', vendor: 'PT PrintSolusi Prima', tanggalMulai: '2024-03-01', tanggalSelesai: '2025-03-01', spkNo: 'SPK/PRNT/2024/002' }
  ]);

  return rawItems.map((item) => ({
    ...item,
    produk: item.produk || item.namaUnit || item.nama || item.model || "Printer Passbook",
    sn: item.sn || item.serialNumber || item.no_sn || item.serial_number || "-",
    outlet: item.outlet || item.nama_outlet || item.lokasi || item.cabang || "CP Medan Utama",
    no_spk: item.no_spk || item.spkNo || item.spk || item["SPK"] || "",
    spkNo: item.spkNo || item.no_spk || item.spk || item["SPK"] || "",
    vendor: item.vendor || item.penyedia || "-",
    status: item.status || "Sewa Berjalan",
  }));
};

export const addPrinter = async (formData) => {
  const noSpk = formData.no_spk || formData.spkNo || formData.spk || "";
  const payload = {
    ...formData,
    produk: formData.produk || formData.namaUnit || formData.nama || "",
    sn: formData.sn || formData.serialNumber || "",
    outlet: formData.outlet || formData.nama_outlet || "",
    no_spk: noSpk,
    spkNo: noSpk,
    vendor: formData.vendor || formData.penyedia || "-",
    tanggalMulai: formData.tanggalMulai || formData.tanggal_mulai || "",
    tanggalSelesai: formData.tanggalSelesai || formData.tanggal_selesai || "",
    status: formData.status || "Sewa Berjalan",
  };
  return addDocumentData(PATHS[0], payload);
};

export const updatePrinter = async (id, formData) => {
  const noSpk = formData.no_spk || formData.spkNo || formData.spk || "";
  const payload = {
    ...formData,
    produk: formData.produk || formData.namaUnit || formData.nama || "",
    sn: formData.sn || formData.serialNumber || "",
    outlet: formData.outlet || formData.nama_outlet || "",
    no_spk: noSpk,
    spkNo: noSpk,
    vendor: formData.vendor || formData.penyedia || "-",
    tanggalMulai: formData.tanggalMulai || formData.tanggal_mulai || "",
    tanggalSelesai: formData.tanggalSelesai || formData.tanggal_selesai || "",
    status: formData.status || "Sewa Berjalan",
  };
  return updateDocumentData(PATHS[0], id, payload);
};

export const deletePrinter = async (id) => {
  return deleteDocumentData(PATHS[0], id);
};

export const importPrinterCSV = async (rows) => {
  return importCollectionCSV(addPrinter, rows);
};
