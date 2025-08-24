<template>
  <n-space vertical>
    <n-space justify="space-between" align="center">
      <n-h1 style="margin-bottom: 0">Юнит экономика по заказам</n-h1>

      <n-spin :show="loading">
        <n-button
            type="primary"
            @click="reloadData"
        >
          Синхронизировать базу
        </n-button>
      </n-spin>
    </n-space>

    <n-spin :show="loading">
      <div style="height: 88vh">
        <ag-grid-vue
            style="width: 100%; height: 100%;"
            @grid-ready="onGridReady"
            :columnDefs="columnDefs"
            :defaultColDef="defaultColDef"
            :masterDetail="true"
            :detailCellRendererParams="detailCellRendererParams"
            :rowData="rowData"
            @first-data-rendered="onFirstDataRendered"
            :pagination="pagination"
            :paginationPageSize="paginationPageSize"
            :paginationPageSizeSelector="paginationPageSizeSelector"
            @filter-changed="onFilterChanged"
            @sort-changed="onSortChanged"
            @pagination-changed="onPaginationChanged"
            :pinnedBottomRowData="pinnedBottomRowData"
            :enableRangeSelection="true"
            :enableClipboard="true"
        />
      </div>
    </n-spin>
  </n-space>
</template>

<script setup>
import {AgGridVue} from "ag-grid-vue3";
import {useUnitEconomyAggrid} from "@/composable/aggrid/useUnitEconomyAggrid";

const {
  columnDefs,
  defaultColDef,
  detailCellRendererParams,
  onFirstDataRendered,
  onGridReady,
  rowData,
  pagination,
  paginationPageSize,
  paginationPageSizeSelector,
  onFilterChanged,
  onSortChanged,
  onPaginationChanged,
  pinnedBottomRowData,
  reloadData,
  loading
} = useUnitEconomyAggrid();
</script>