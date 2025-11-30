const STORAGE_CATALOG = [

  // =========================
  // 🔵 SATA SSDs
  // =========================
  {
    id: "sata-240",
    name: "240GB SATA SSD",
    price: 1800,
    type: "SATA",
    capacityGb: 240,
    seqRead: "520 MB/s",
    seqWrite: "450 MB/s",
    powerDraw: 3,
    amazonUrl: "#"
  },
  {
    id: "sata-480",
    name: "480GB SATA SSD",
    price: 2600,
    type: "SATA",
    capacityGb: 480,
    seqRead: "550 MB/s",
    seqWrite: "500 MB/s",
    powerDraw: 3,
    amazonUrl: "#"
  },
  {
    id: "sata-1tb",
    name: "1TB SATA SSD",
    price: 4200,
    type: "SATA",
    capacityGb: 1000,
    seqRead: "560 MB/s",
    seqWrite: "520 MB/s",
    powerDraw: 3,
    amazonUrl: "#"
  },

  // =========================
  // 🟣 NVMe GEN 3
  // =========================
  {
    id: "nvme-500-g3",
    name: "500GB NVMe PCIe Gen3 SSD",
    price: 3200,
    type: "NVMe",
    capacityGb: 500,
    seqRead: "3500 MB/s",
    seqWrite: "3000 MB/s",
    powerDraw: 6,
    amazonUrl: "#"
  },
  {
    id: "nvme-1tb-g3",
    name: "1TB NVMe PCIe Gen3 SSD",
    price: 5500,
    type: "NVMe",
    capacityGb: 1000,
    seqRead: "3500 MB/s",
    seqWrite: "3000 MB/s",
    powerDraw: 6,
    amazonUrl: "#"
  },

  // =========================
  // 🟢 NVMe GEN 4
  // =========================
  {
    id: "nvme-1tb-g4",
    name: "1TB NVMe PCIe Gen4 SSD",
    price: 7900,
    type: "NVMe",
    capacityGb: 1000,
    seqRead: "7000 MB/s",
    seqWrite: "6000 MB/s",
    powerDraw: 8,
    amazonUrl: "#"
  },
  {
    id: "nvme-2tb-g4",
    name: "2TB NVMe PCIe Gen4 SSD",
    price: 13500,
    type: "NVMe",
    capacityGb: 2000,
    seqRead: "7200 MB/s",
    seqWrite: "6500 MB/s",
    powerDraw: 9,
    amazonUrl: "#"
  },

  // =========================
  // ⚫ HARD DISK DRIVES
  // =========================
  {
    id: "hdd-1tb",
    name: "1TB 7200RPM HDD",
    price: 3200,
    type: "HDD",
    capacityGb: 1000,
    seqRead: "160 MB/s",
    seqWrite: "150 MB/s",
    powerDraw: 8,
    amazonUrl: "#"
  },
  {
    id: "hdd-2tb",
    name: "2TB 7200RPM HDD",
    price: 5200,
    type: "HDD",
    capacityGb: 2000,
    seqRead: "180 MB/s",
    seqWrite: "160 MB/s",
    powerDraw: 9,
    amazonUrl: "#"
  },
  {
    id: "hdd-4tb",
    name: "4TB 7200RPM HDD",
    price: 8900,
    type: "HDD",
    capacityGb: 4000,
    seqRead: "200 MB/s",
    seqWrite: "180 MB/s",
    powerDraw: 10,
    amazonUrl: "#"
  }

];
