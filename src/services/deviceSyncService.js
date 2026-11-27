import { addKomputer, updateKomputer } from "./komputerService";
import { addLaptop, updateLaptop } from "./laptopService";
import { addPrinter, updatePrinter } from "./printerService";
import { findMatchingInventoryItem } from "../utils/inventoryMatcher";

/**
 * Determine which device module an item belongs to based on name & category.
 * Returns "laptop" | "printer" | "komputer" | null.
 */
export const detectDeviceTarget = (namaBarang = "", kategori = "") => {
  const name = String(namaBarang || "").toLowerCase();
  const cat = String(kategori || "").toLowerCase();

  if (!name && !cat) return null;

  // 1. Laptop detection (check before generic IT Hardware / Komputer)
  if (
    /\b(laptop|notebook|elitebook|probook|thinkpad|macbook|zenbook|vivobook|ideapad|latitude|inspiron|x360)\b/i.test(
      name
    )
  ) {
    return "laptop";
  }

  // 2. Printer / Scanner detection
  if (
    cat.includes("cetak") ||
    cat.includes("printer") ||
    /\b(printer|passbook|epson|lq[\s-]?310|lq[\s-]?2190|laserjet|inkjet|ecotank|eco\s*tank|scanner|dot\s*matrix|sp\s*40|bp[\s-]?20|plq)\b/i.test(
      name
    )
  ) {
    return "printer";
  }

  // 3. Desktop PC / Komputer detection
  if (
    cat.includes("komputer") ||
    /\b(pc|komputer|computer|desktop|optiplex|workstation|all[\s-]?in[\s-]?one|aio|sff|mff|tower)\b/i.test(
      name
    )
  ) {
    return "komputer";
  }

  return null;
};

/**
 * Parse serial numbers from a BAST item row.
 * Supports single SN or multiple SNs separated by newline, comma, or semicolon.
 */
export const parseItemSerialNumbers = (snRaw = "", qty = 1) => {
  const count = Math.max(1, Number(qty) || 1);
  const parts = String(snRaw || "")
    .split(/[\n,;]+/)
    .map((s) => s.trim())
    .filter((s) => s && s !== "-");

  if (parts.length > 0) {
    // If user entered multiple SNs, return all of them; if fewer than qty, pad with "-" only when needed
    if (parts.length >= count) {
      return parts;
    }
    // When 1 SN is given for qty === 1, returns [sn]
    if (count === 1) return parts;
    const padded = [...parts];
    while (padded.length < count) {
      padded.push("");
    }
    return padded;
  }

  return Array.from({ length: count }, () => "");
};

/**
 * Resolve SPK & vendor metadata for a BAST item from inventory & spkList.
 */
const resolveItemMetadata = (item, inventory = [], spkList = []) => {
  const matchedInv = findMatchingInventoryItem(item, inventory);
  const noSpk = item.no_spk || matchedInv?.no_spk || "";

  let matchedSpk = null;
  if (noSpk && Array.isArray(spkList)) {
    const normSpk = String(noSpk).trim().toLowerCase();
    matchedSpk = spkList.find(
      (s) => String(s.no_spk || "").trim().toLowerCase() === normSpk
    );
  }

  const vendor =
    matchedInv?.vendor_nama && matchedInv.vendor_nama !== "-"
      ? matchedInv.vendor_nama
      : matchedSpk?.vendor_nama || "-";

  return {
    inventoryId: item.inventoryId || matchedInv?.id || null,
    kategori: item.kategori || matchedInv?.kategori || "",
    no_spk: noSpk || matchedSpk?.no_spk || "",
    no_pks: matchedInv?.no_pks || matchedSpk?.no_pks || "",
    vendor,
    tanggalMulai:
      matchedInv?.tanggal_mulai || matchedSpk?.tanggal_mulai || "",
    tanggalSelesai:
      matchedInv?.tanggal_selesai || matchedSpk?.tanggal_selesai || "",
    status: matchedInv?.status || matchedSpk?.status || "Sewa Berjalan",
  };
};

const findExistingDevice = (list = [], sn, bastItemKey) => {
  const normSn = String(sn || "").trim().toLowerCase();
  if (normSn && normSn !== "-") {
    const bySn = list.find(
      (d) => String(d.sn || d.serialNumber || "").trim().toLowerCase() === normSn
    );
    if (bySn) return bySn;
  }
  if (bastItemKey) {
    const byKey = list.find((d) => d.bastItemKey === bastItemKey);
    if (byKey) return byKey;
  }
  return null;
};

/**
 * Automatically sync outgoing BAST items to Perangkat Komputer, Laptop, and Printer
 * once a letter number (nomorSurat) is issued.
 */
export const syncDevicesFromBast = async ({
  bast,
  inventory = [],
  spkList = [],
  computers = [],
  laptops = [],
  printers = [],
}) => {
  if (!bast || !bast.nomorSurat || !String(bast.nomorSurat).trim()) {
    return { createdCount: 0, updatedCount: 0, skipped: true };
  }

  const isKeluar =
    bast.jenisTransaksi === "Barang Keluar" ||
    bast.jenis_transaksi === "Barang Keluar";
  if (!isKeluar) {
    return { createdCount: 0, updatedCount: 0, skipped: true };
  }

  const bastItems = Array.isArray(bast.items) ? bast.items : [];
  let createdCount = 0;
  let updatedCount = 0;

  const compPool = [...computers];
  const laptopPool = [...laptops];
  const printerPool = [...printers];

  for (let itemIdx = 0; itemIdx < bastItems.length; itemIdx++) {
    const item = bastItems[itemIdx];
    const namaBarang = item.namaBarang || item.nama || item.produk || "";
    if (!namaBarang.trim()) continue;

    const meta = resolveItemMetadata(item, inventory, spkList);
    const target = detectDeviceTarget(namaBarang, meta.kategori);
    if (!target) continue;

    const snList = parseItemSerialNumbers(item.sn, item.jumlah || item.kuantitas || 1);
    const outlet =
      item.outlet ||
      bast.tujuan ||
      bast.outletTujuan ||
      bast.penerimaInstansi ||
      "";
    const penerimaNama = bast.penerimaNama || bast.pihak2Nama || "";
    const tanggalBast = bast.tanggal || new Date().toISOString().slice(0, 10);

    for (let snIdx = 0; snIdx < snList.length; snIdx++) {
      const snVal = snList[snIdx] || "-";
      const bastItemKey = `${bast.id || bast.nomorSurat}::${itemIdx}::${snIdx}`;

      const commonFields = {
        produk: namaBarang,
        namaUnit: namaBarang,
        sn: snVal,
        serialNumber: snVal,
        no_spk: meta.no_spk,
        spkNo: meta.no_spk,
        no_pks: meta.no_pks,
        inventoryId: meta.inventoryId,
        penyedia: meta.vendor,
        vendor: meta.vendor,
        tanggalMulai: meta.tanggalMulai || tanggalBast,
        tanggalSelesai: meta.tanggalSelesai || "",
        status: meta.status || "Sewa Berjalan",
        kondisi: "BAIK",
        bastId: bast.id || null,
        bastItemKey,
        nomorSurat: bast.nomorSurat,
        tanggalBast,
        keterangan: item.keterangan || `BAST Keluar: ${bast.nomorSurat}`,
      };

      if (target === "komputer") {
        const existing = findExistingDevice(compPool, snVal, bastItemKey);
        const payload = {
          ...(existing || {}),
          ...commonFields,
          outlet: outlet || existing?.outlet || "",
          username: existing?.username || penerimaNama || "",
        };
        if (existing?.id) {
          await updateKomputer(existing.id, payload);
          updatedCount++;
        } else {
          const res = await addKomputer(payload);
          const created = res?.data || res || payload;
          compPool.push(created);
          createdCount++;
        }
      } else if (target === "laptop") {
        const existing = findExistingDevice(laptopPool, snVal, bastItemKey);
        const payload = {
          ...(existing || {}),
          ...commonFields,
          nama: existing?.nama && existing.nama !== "Pengguna Pegadaian"
            ? existing.nama
            : penerimaNama || outlet || "Pengguna Pegadaian",
          departemen: existing?.departemen || outlet || "",
          outlet: outlet || existing?.outlet || "",
        };
        if (existing?.id) {
          await updateLaptop(existing.id, payload);
          updatedCount++;
        } else {
          const res = await addLaptop(payload);
          const created = res?.data || res || payload;
          laptopPool.push(created);
          createdCount++;
        }
      } else if (target === "printer") {
        const existing = findExistingDevice(printerPool, snVal, bastItemKey);
        const payload = {
          ...(existing || {}),
          ...commonFields,
          outlet: outlet || existing?.outlet || "",
          username: existing?.username || penerimaNama || "",
        };
        if (existing?.id) {
          await updatePrinter(existing.id, payload);
          updatedCount++;
        } else {
          const res = await addPrinter(payload);
          const created = res?.data || res || payload;
          printerPool.push(created);
          createdCount++;
        }
      }
    }
  }

  return { createdCount, updatedCount, skipped: false };
};
