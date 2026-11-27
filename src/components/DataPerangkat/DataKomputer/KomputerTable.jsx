import React from "react";
import { Edit, Trash2, QrCode } from "lucide-react";
import Pagination from "../../Common/Pagination";

const textValue = (...values) => {
  const value = values.find((item) => item !== undefined && item !== null && String(item).trim() !== "");
  return value === undefined ? "-" : String(value);
};

const dateValue = (...values) => {
  const value = values.find((item) => item !== undefined && item !== null && item !== "");
  if (!value) return "-";
  if (typeof value.toDate === "function") return value.toDate().toLocaleDateString("id-ID");
  if (value.seconds) return new Date(value.seconds * 1000).toLocaleDateString("id-ID");
  return String(value);
};

export default function KomputerTable({
  isLoading, paginatedData = [], filteredData = [], userRole,
  currentPage, totalPages, startIndex, itemsPerPage,
  setCurrentPage, onEdit, onDelete, onQr,
}) {
  const canEdit = userRole === "admin" || userRole === "officer" || userRole === "user";
  const headers = [
    "Kode Outlet", "Nama Outlet", "Username", "Hostname", "Product Hardware",
    "Serial Number", "SPK", "Awal Sewa", "Akhir Sewa", "Ip Address", "Mac",
    "Physical Memory", "CPU", "Physical Disk", "OS Name", "OS Version",
    "Last Update", "Time Update",
  ];

  return (
    <div className="flex flex-col">
      <div className="overflow-x-auto custom-scrollbar">
        <table className="w-full text-left border-collapse border border-slate-200 dark:border-slate-800 min-w-[2200px] bg-white dark:bg-slate-900 transition-colors">
          <thead>
            <tr className="bg-slate-50 dark:bg-slate-950 text-slate-600 dark:text-slate-300 text-xs font-bold border-b border-slate-200 dark:border-slate-800">
              <th className="p-3.5 text-center w-12">No</th>
              {headers.map((header) => <th key={header} className="p-3.5 whitespace-nowrap">{header}</th>)}
              {canEdit && <th className="p-3.5 text-center">Aksi</th>}
            </tr>
          </thead>
          <tbody className="text-xs text-slate-800 dark:text-slate-200 divide-y divide-slate-200 dark:divide-slate-800">
            {isLoading ? (
              <tr>
                <td colSpan={headers.length + 1 + Number(canEdit)} className="p-6 text-center text-slate-500">
                  Memuat data komputer...
                </td>
              </tr>
            ) : paginatedData.length === 0 ? (
              <tr>
                <td colSpan={headers.length + 1 + Number(canEdit)} className="p-6 text-center text-slate-500">
                  Tidak ada data komputer ditemukan.
                </td>
              </tr>
            ) : (
              paginatedData.map((comp, index) => {
                const row = [
                  textValue(comp.idOutlet, comp.id_outlet, comp.kodeOutlet, comp.kode_outlet, comp["Kode Outlet"], comp["Outlet Id"]),
                  textValue(comp.outlet, comp.nama_outlet, comp["Nama Outlet"], comp.lokasi, comp.cabang),
                  textValue(comp.username, comp.user),
                  textValue(comp.hostname, comp.host),
                  textValue(comp.produk, comp.namaUnit, comp.nama, comp.model, comp["Product Hardware"]),
                  textValue(comp.sn, comp.serialNumber, comp.no_sn, comp.serial_number, comp["Serial Number"]),
                  textValue(comp.no_spk, comp.spk, comp.spkNo, comp["SPK"]),
                  dateValue(comp.tanggalMulai, comp.tanggal_mulai, comp["Awal Sewa"]),
                  dateValue(comp.tanggalSelesai, comp.tanggal_selesai, comp["Akhir Sewa"]),
                  textValue(comp.ipAddress, comp.ip_address, comp.ip, comp["Ip Address"], comp["IP Address"]),
                  textValue(comp.macAddress, comp.mac_address, comp.mac, comp["Mac"], comp["MAC Address"]),
                  textValue(comp.ram, comp.memory, comp.physicalMemory, comp.physical_memory, comp["Physical Memory"]),
                  textValue(comp.cpu, comp.processor, comp["CPU"]),
                  textValue(comp.storage, comp.harddisk, comp.ssd, comp.physicalDisk, comp.physical_disk, comp["Physical Disk"]),
                  textValue(comp.os, comp.osName, comp.os_name, comp.operating_system, comp["OS Name"]),
                  textValue(comp.osVersion, comp.os_version, comp["OS Version"]),
                  dateValue(comp.lastUpdate, comp.last_update, comp.tanggalUpdate, comp["Last Update"]),
                  textValue(comp.timeUpdate, comp.time_update, comp.jamUpdate, comp["Time Update"]),
                ];

                const enrichedComp = {
                  ...comp,
                  kategori: "KOMPUTER",
                  isKomputer: true,
                  idOutlet: row[0],
                  outlet: row[1],
                  username: row[2],
                  hostname: row[3],
                  produk: row[4],
                  sn: row[5],
                  no_spk: row[6],
                  tanggalMulai: row[7],
                  tanggalSelesai: row[8],
                  ipAddress: row[9],
                  macAddress: row[10],
                  ram: row[11],
                  cpu: row[12],
                  storage: row[13],
                  os: row[14],
                  osVersion: row[15],
                  lastUpdate: row[16],
                  timeUpdate: row[17],
                };

                return (
                  <tr key={comp.id || index} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/50 transition-colors">
                    <td className="p-3.5 text-center font-mono text-slate-400">{startIndex + index + 1}</td>
                    {row.map((value, cellIndex) => (
                      <td key={headers[cellIndex]} className="p-3.5 align-top">
                        <div className="max-w-60 truncate" title={value}>{value}</div>
                      </td>
                    ))}
                    {canEdit && (
                      <td className="p-3.5 text-center">
                        <div className="flex justify-center gap-1.5">
                          <button onClick={() => onQr && onQr(enrichedComp)} title="Cetak QR" className="p-1.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 rounded-lg cursor-pointer transition-colors">
                            <QrCode className="w-4 h-4" />
                          </button>
                          <button onClick={() => onEdit && onEdit(comp)} title="Edit" className="p-1.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-emerald-600 dark:text-emerald-400 rounded-lg cursor-pointer transition-colors">
                            <Edit className="w-4 h-4" />
                          </button>
                          <button onClick={() => onDelete && onDelete(comp.id, comp.produk || comp.namaUnit)} title="Hapus" className="p-1.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-rose-600 dark:text-rose-400 rounded-lg cursor-pointer transition-colors">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      <Pagination
        currentPage={currentPage}
        totalPages={totalPages}
        totalItems={filteredData.length || paginatedData.length}
        startIndex={startIndex}
        itemsPerPage={itemsPerPage}
        onPageChange={setCurrentPage}
      />
    </div>
  );
}
