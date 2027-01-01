export interface MapPoint {
  id: string;
  k: string; // kind 分类 key，见 categories.ts
  x: number; // 0-1024 地图单位，Leaflet lng=x
  y: number; // 0-1024 地图单位，Leaflet lat=-y
  n: string; // 英文名
  z?: string; // 中文名（开放数据匹配到时）
  t?: string; // 子类型
  d?: string; // 开放数据说明（英文）
  a?: string; // 区域英文
  az?: string; // 区域中文
  r?: string; // region key
  e?: string; // edition
  s: string; // 来源
}

export interface PointsFile {
  meta: {
    generatedAt: string;
    total: number;
    sources: { name: string; license: string; url: string }[];
    mergeStats: Record<string, number>;
    byKind: Record<string, number>;
    schema: string;
  };
  points: MapPoint[];
}

export interface CustomPin {
  id: string;
  name: string;
  kind: string;
  x: number;
  y: number;
  note?: string;
  createdAt: number;
}

export type TileStyle = 'day' | 'night' | 'contrast';
export type StatusFilter = 'all' | 'done' | 'todo';
