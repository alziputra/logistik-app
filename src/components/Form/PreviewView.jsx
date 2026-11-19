import React from "react";
import { Printer, CheckCircle2, ArrowLeft, AlertCircle, History } from "lucide-react";

const formatIndonesianDate = (dateStr) => {
  if (!dateStr) return "4 Agustus 2026";
  const date = new Date(dateStr);
  if (isNaN(date.getTime())) return dateStr;
  const months = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
  return `${date.getDate()} ${months[date.getMonth()]} ${date.getFullYear()}`;
};

const checkNomorValid = (nomor, jenis = "Barang Keluar") => {
  if (!nomor || typeof nomor !== "string") return false;
  const trimmed = nomor.trim();
  const parts = trimmed.split("/");
  if (jenis === "Barang Masuk") {
    if (parts.length !== 3) return false;
    const [num, kode, year] = parts;
    if (!num || ["0", "00", "000"].includes(num) || num.trim() === "") return false;
    if (!kode || kode === "....." || kode.trim() === "") return false;
    if (!year || !/^\d{4}$/.test(year)) return false;
    return true;
  }
  if (parts.length < 4) return false;
  const num = parts[0];
  if (!num || ["0", "00", "000"].includes(num) || num.trim() === "") return false;
  const lastPart = parts[parts.length - 1];
  if (!lastPart || !/^\d{4}$/.test(lastPart)) return false;
  return true;
};

const PreviewView = ({ formData = {}, items = [], activeTransaction = null, setView = () => {}, handleSaveTransaction = () => {}, isSaving = false, isViewOnly = false }) => {
  const isMasuk = formData.jenisTransaksi === "Barang Masuk";
  const nomorIsValid = checkNomorValid(formData.nomorSurat, formData.jenisTransaksi);

  const handlePrint = () => {
    if (!nomorIsValid) {
      alert("⚠️ Harap masukkan nomor surat terlebih dahulu sebelum mencetak dokumen!");
      return;
    }
    window.print();
  };

  const handleSave = async (e) => {
    if (e && e.preventDefault) e.preventDefault();
    if (!nomorIsValid) {
      alert("⚠️ Harap masukkan nomor surat terlebih dahulu sebelum menyimpan transaksi!");
      return;
    }
    if (handleSaveTransaction) {
      await handleSaveTransaction();
    }
  };

  // Kalo data tujuan kosong (surat baru), tampilkan titik-titik (bukan hardcoded CPS METRO)
  const tujuanStr = isMasuk ? formData.tujuan || formData.penerimaInstansi || "LOGISTIK KANWIL VIII" : formData.tujuan || formData.outletTujuan || formData.pihak2Instansi || formData.penerimaInstansi || "........................";

  const itemsPerPage = 8;
  const itemPages = items.length
    ? Array.from({ length: Math.ceil(items.length / itemsPerPage) }, (_, pageIndex) =>
        items.slice(pageIndex * itemsPerPage, (pageIndex + 1) * itemsPerPage)
      )
    : [[]];
  const renderDocumentContent = () => (
    <div id="printable-area">
      {itemPages.map((pageItems, pageIndex) => {
        const isFirstPage = pageIndex === 0;
        const isLastPage = pageIndex === itemPages.length - 1;
        const firstItemIndex = pageIndex * itemsPerPage;

        return (
          <section className="print-page bg-white text-black p-5 sm:p-8 w-full min-w-150 sm:min-w-0 min-h-225 sm:min-h-237.5" key={`print-page-${pageIndex}`}>
            <header className="print-document-header flex items-center justify-between pb-2 border-b-[3px] border-black mb-5">
              <img
                src="/logo-pegadaian.png"
                alt="Logo Pegadaian"
                className="h-10 sm:h-12 w-auto object-contain print-logo"
                onError={(e) => {
                  e.target.src = "/logo-pegadaian.svg";
                }}
              />
              <div className="text-right">
                <h1 className="text-sm sm:text-base font-extrabold uppercase tracking-wider text-black leading-tight font-sans">DEPARTEMEN LOGISTIK</h1>
                <p className="text-[10px] sm:text-xs text-gray-600 font-medium">Sistem Informasi Manajemen Barang</p>
              </div>
            </header>

            <main className="print-page-content flex-1">
              {isFirstPage && (
                <>
                  <div className="text-center mb-6 sm:mb-8">
                    <h2 className="text-xs sm:text-sm font-extrabold underline uppercase text-black leading-tight tracking-wide">
                      BERITA ACARA SERAH TERIMA {formData.jenisTransaksi ? formData.jenisTransaksi.toUpperCase() : "BARANG KELUAR"}
                    </h2>
                    <p className="text-[11px] sm:text-xs text-black mt-1 font-medium">
                      Nomor: {formData.nomorSurat || (isMasuk ? `...../...../${new Date().getFullYear()}` : `...../00108.00/04/${new Date().getFullYear()}`)}
                    </p>
                  </div>
                  <div className="bg-[#FFE600] px-3 py-1.5 mb-3.5 text-[11px] sm:text-xs font-bold text-black border border-black flex items-center gap-2">
                    <span>Penerima Barang:</span>
                    <span className="font-extrabold uppercase">{tujuanStr}</span>
                  </div>
                  <p className="text-[11px] sm:text-xs text-black leading-relaxed mb-3.5">
                    Pada hari ini, tanggal <strong className="font-bold">{formatIndonesianDate(formData.tanggal)}</strong> bertempat di{" "}
                    <strong className="font-bold">{formData.lokasi || "Jakarta"}</strong>, telah dilakukan serah terima barang dengan rincian sebagai berikut:
                  </p>
                </>
              )}

              <table className="w-full table-fixed border-collapse mb-3.5 text-[11px] sm:text-xs border border-black">
                <colgroup>
                  <col className="w-[6%]" />
                  <col className="w-[25%]" />
                  <col className="w-[15%]" />
                  <col className="w-[8%]" />
                  <col className="w-[10%]" />
                  <col className="w-[18%]" />
                  <col className="w-[18%]" />
                </colgroup>
                <thead>
                  <tr className="bg-gray-100 font-bold text-black border-b border-black">
                    <th className="border border-black py-1.5 px-1.5 sm:px-2 text-center font-bold">No</th>
                    <th className="border border-black py-1.5 px-1.5 sm:px-2 text-left font-bold">Nama Barang</th>
                    <th className="border border-black py-1.5 px-1.5 sm:px-2 text-left font-bold">S/N</th>
                    <th className="border border-black py-1.5 px-1.5 sm:px-2 text-center font-bold">Qty</th>
                    <th className="border border-black py-1.5 px-1.5 sm:px-2 text-center font-bold">Satuan</th>
                    <th className="border border-black py-1.5 px-1.5 sm:px-2 text-left font-bold">{isMasuk ? "Outlet / Asal" : "Outlet Tujuan"}</th>
                    <th className="border border-black py-1.5 px-1.5 sm:px-2 text-left font-bold">Keterangan</th>
                  </tr>
                </thead>
                <tbody>
                  {pageItems.map((item, index) => (
                    <tr key={item.id || firstItemIndex + index} className="text-black">
                      <td className="border border-black py-1.5 px-1.5 sm:px-2 text-center">{firstItemIndex + index + 1}</td>
                      <td className="border border-black py-1.5 px-1.5 sm:px-2 font-medium">{item.namaBarang || item.nama}</td>
                      <td className="border border-black py-1.5 px-1.5 sm:px-2 font-mono text-[10px] sm:text-[11px]">{item.sn || "-"}</td>
                      <td className="border border-black py-1.5 px-1.5 sm:px-2 text-center font-bold">{item.jumlah || item.kuantitas}</td>
                      <td className="border border-black py-1.5 px-1.5 sm:px-2 text-center">{item.satuan || "Unit"}</td>
                      <td className="border border-black py-1.5 px-1.5 sm:px-2 uppercase">
                        {item.outlet || (isMasuk ? formData.asalOutlet || "LOGISTIK KANWIL VIII" : tujuanStr !== "........................" ? tujuanStr : "-")}
                      </td>
                      <td className="border border-black py-1.5 px-1.5 sm:px-2">{item.keterangan || "-"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {isLastPage && (
                <>
                  <p className="text-[11px] sm:text-xs text-black leading-relaxed mb-3.5">
                    Demikian Berita Acara Serah Terima Barang ini dibuat dengan sebenarnya dalam keadaan sadar dan tanpa paksaan dari pihak manapun, untuk dapat dipergunakan sebagaimana mestinya.
                  </p>
                  <div className="bg-[#FFE600] px-3 py-1.5 mb-4 sm:mb-6 text-[11px] sm:text-xs font-bold text-black border border-black">
                    NOTE : MOHON UNTUK DISIMPAN SEBAGAI BUKTI SAH SERAH TERIMA BARANG
                  </div>
                  <div className="flex justify-between items-start text-[10px] sm:text-xs text-black mb-4 sm:mb-6">
                    <div className="text-left w-1/3">
                      <p className="font-semibold mb-14 sm:mb-16">{isMasuk ? "Yang Menyerahkan," : "Yang Menerima,"}</p>
                      <p className="font-bold underline uppercase text-black wrap-break-word">
                        {isMasuk ? formData.pihak1Nama || formData.pengirimNama || "........................" : formData.pihak2Nama || formData.penerimaNama || "........................"}
                      </p>
                      <p className="text-[9px] sm:text-[11px] text-gray-700 leading-tight mt-0.5">
                        {isMasuk ? formData.pihak1Jabatan || formData.pengirimJabatan || "" : formData.pihak2Jabatan || formData.penerimaJabatan || ""}
                      </p>
                    </div>
                    <div className="text-center w-1/3">
                      <p className="font-semibold mb-14 sm:mb-16">{isMasuk ? "Yang Menerima," : "Yang Menyerahkan,"}</p>
                      <p className="font-bold underline uppercase text-black wrap-break-word">
                        {isMasuk ? formData.pihak2Nama || formData.penerimaNama || "EVI NOVIAWATI" : formData.pihak1Nama || formData.pengirimNama || "EVI NOVIAWATI"}
                      </p>
                      <p className="text-[9px] sm:text-[11px] text-gray-700 leading-tight mt-0.5">
                        {isMasuk ? formData.pihak2Jabatan || formData.penerimaJabatan || "Officer" : formData.pihak1Jabatan || formData.pengirimJabatan || "Officer"}
                      </p>
                    </div>
                    <div className="text-right w-1/3">
                      <p className="font-semibold mb-14 sm:mb-16">Mengetahui,</p>
                      <p className="font-bold underline uppercase text-black wrap-break-word">{formData.pihakMengetahuiNama || formData.mengetahuiNama || "ZONI RAHMAWAN PUTRA"}</p>
                      <p className="text-[9px] sm:text-[11px] text-gray-600 leading-tight mt-0.5">
                        {formData.pihakMengetahuiJabatan || formData.mengetahuiJabatan || "Kabag Pengadaan dan Logistik"}
                      </p>
                    </div>
                  </div>
                </>
              )}
            </main>

            <footer className="official-footer mt-auto pt-1.5 border-t-2 border-black text-black pb-0.5">
              <p className="font-bold text-xs uppercase mb-0.5">PT. PEGADAIAN</p>
              <p className="text-[10px] sm:text-[11px] text-gray-700 leading-tight">Kantor Wilayah VIII Jakarta 1</p>
              <p className="text-[10px] sm:text-[11px] text-gray-700 leading-tight">Jl. Senen Raya No. 36 Jakarta Pusat 10410</p>
              <p className="text-[10px] sm:text-[11px] text-gray-700 leading-tight">Telp : (021) 3840229 &nbsp;&nbsp;&nbsp;&nbsp; Fax : (021) 3454116</p>
            </footer>
          </section>
        );
      })}
    </div>
  );

  return (
    <div className="w-full pt-5 sm:pt-2 pb-6 print:p-0">
      {/* A4 print styles keep long item lists flowing across pages. */}
      <style>{`
        @media print {
          @page {
            size: A4 portrait;
            margin: 10mm 8mm;
          }
          html, body, #root, main, section, article {
            margin: 0 !important;
            padding: 0 !important;
            background: #ffffff !important;
          }
          body * {
            visibility: hidden !important;
          }
          .print\\:hidden {
            display: none !important;
          }
          #printable-area, #printable-area * {
            visibility: visible !important;
          }
          #printable-area {
            position: static !important;
            width: 100% !important;
            max-width: 100% !important;
            height: auto !important;
            min-height: 0 !important;
            max-height: none !important;
            margin: 0 !important;
            padding: 0 !important;
            box-shadow: none !important;
            border: none !important;
            border-radius: 0 !important;
            background: #ffffff !important;
            display: block !important;
            box-sizing: border-box !important;
            page-break-inside: auto !important;
            break-inside: auto !important;
          }
          #printable-area > .print-page {
            display: flex !important;
            flex-direction: column !important;
            width: 100% !important;
            height: 277mm !important;
            min-height: 277mm !important;
            max-height: 277mm !important;
            margin: 0 !important;
            padding: 0 8mm !important;
            box-sizing: border-box !important;
            overflow: visible !important;
            page-break-after: always !important;
            break-after: page !important;
            page-break-inside: avoid !important;
            break-inside: avoid !important;
          }
          #printable-area > .print-page:last-child {
            page-break-after: auto !important;
            break-after: auto !important;
          }
          .print-document-header {
            flex: 0 0 18mm !important;
            height: 18mm !important;
            min-height: 18mm !important;
            box-sizing: border-box !important;
          }
          .print-logo {
            height: 9mm !important;
          }
          .print-page-content {
            flex: 1 1 auto !important;
            min-height: 0 !important;
            overflow: visible !important;
          }
          .official-footer {
            flex: 0 0 18mm !important;
            height: 18mm !important;
            min-height: 18mm !important;
            margin-top: auto !important;
            box-sizing: border-box !important;
          }
          .print-wrapper,
          .print-wrapper > div {
            overflow: visible !important;
          }
          .bg-\\[\\#FFE600\\] {
            background-color: #FFE600 !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          .bg-gray-100 {
            background-color: #F3F4F6 !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          #printable-area table {
            width: 100% !important;
            table-layout: fixed !important;
            border-collapse: collapse !important;
            page-break-inside: auto !important;
            break-inside: auto !important;
          }
          #printable-area table thead {
            display: table-header-group !important;
          }
          #printable-area table tr {
            page-break-inside: avoid !important;
            break-inside: avoid !important;
          }
        }
      `}</style>

      {/* Warning Banner if Nomor Surat is missing or invalid */}
      {!nomorIsValid && !isViewOnly && (
        <div className="print:hidden mb-2.5 px-3.5 py-2.5 bg-amber-500/10 border border-amber-500/30 rounded-2xl flex items-center gap-2 text-amber-500 dark:text-amber-400 text-xs font-semibold shadow-sm">
          <AlertCircle className="w-4 h-4 shrink-0 text-amber-500 dark:text-amber-400" />
          <span>Nomor surat belum diisi! Harap masukkan nomor surat terlebih dahulu untuk mencetak atau menyimpan transaksi.</span>
        </div>
      )}

      {/* Top Action Bar (Dedicated Toolbar Card - Clean Light & Dark Mode Styling) */}
      <div className="print:hidden mb-3 p-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm dark:shadow-md flex flex-wrap items-center justify-between gap-2.5 transition-colors">
        <div className="flex items-center gap-2">
          {/* Tombol Kembali ke Riwayat (jika Mode Lihat Surat) atau Edit Kembali (jika di Mobile) */}
          {isViewOnly ? (
            <button
              type="button"
              onClick={() => setView("riwayat")}
              className="flex items-center gap-1.5 text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 font-bold text-xs transition-colors cursor-pointer shrink-0 active:scale-95 shadow-sm"
            >
              <ArrowLeft className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <span>Kembali ke Riwayat</span>
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={() => setView("form")}
                className="lg:hidden flex items-center gap-1.5 text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 font-semibold text-xs transition-colors cursor-pointer shrink-0"
              >
                <ArrowLeft className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                <span>Edit Kembali</span>
              </button>
              {(formData?.id || activeTransaction?.id) && (
                <button
                  type="button"
                  onClick={() => setView("riwayat")}
                  className="flex items-center gap-1.5 text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 font-bold text-xs transition-colors cursor-pointer shrink-0 active:scale-95 shadow-xs"
                  title="Lihat transaksi ini pada tabel Riwayat"
                >
                  <History className="w-4 h-4 text-[#00753A] dark:text-emerald-400" />
                  <span>Buka Riwayat</span>
                </button>
              )}
            </>
          )}
        </div>

        <div className="flex items-center gap-2">
          {/* Tombol Cetak Surat (Langsung siap diklik setelah simpan) */}
          <button
            type="button"
            onClick={handlePrint}
            className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl border font-bold text-xs transition-all cursor-pointer shrink-0 shadow-sm active:scale-95 ${
              nomorIsValid
                ? "bg-blue-600 hover:bg-blue-500 text-white border-blue-600 shadow-blue-600/20"
                : "bg-slate-200 dark:bg-slate-800 text-slate-400 dark:text-slate-500 border-slate-300 dark:border-slate-700 cursor-not-allowed opacity-75"
            }`}
            title="Cetak Surat (A4)"
          >
            <Printer className="w-4 h-4" />
            <span>Cetak</span>
          </button>

          {!isViewOnly && (
            <button
              type="button"
              onClick={handleSave}
              disabled={isSaving}
              className={`flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all shadow-md cursor-pointer disabled:opacity-70 active:scale-95 shrink-0 ${
                nomorIsValid
                  ? "bg-emerald-600 hover:bg-emerald-500 text-white shadow-emerald-600/20"
                  : "bg-slate-200 dark:bg-slate-800 text-slate-400 dark:text-slate-500 border border-slate-300 dark:border-slate-700 cursor-not-allowed opacity-75"
              }`}
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>{isSaving ? "Menyimpan..." : formData?.id || activeTransaction?.id ? "Perbarui Transaksi" : "Simpan Transaksi"}</span>
            </button>
          )}
        </div>
      </div>

      {/* Printable Area Container Card */}
      <div className="print-wrapper w-full bg-white shadow-xl print:shadow-none relative text-slate-900 rounded-2xl print:rounded-none overflow-hidden print:overflow-visible border border-slate-200 print:border-none">
        <div className="overflow-x-auto bg-white">{renderDocumentContent()}</div>
      </div>
    </div>
  );
};

export default PreviewView;
