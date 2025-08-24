import {ref, shallowRef} from "vue";
import currency from "currency.js";
import {
    ClientSideRowModelModule,
    ModuleRegistry,
    RowApiModule,
    ValidationModule,
    NumberFilterModule,
    PaginationModule,
    ClientSideRowModelApiModule,
    PinnedRowModule,
} from "ag-grid-community";
import {
    ColumnMenuModule,
    ColumnsToolPanelModule,
    ContextMenuModule,
    SetFilterModule,
    MasterDetailModule,
    DateFilterModule,
    ClipboardModule,
    CellSelectionModule,
    CellStyleModule
} from "ag-grid-enterprise";

const api = 'http://localhost:3000';

ModuleRegistry.registerModules([RowApiModule, ClientSideRowModelModule, ColumnsToolPanelModule, NumberFilterModule, CellSelectionModule, MasterDetailModule, ClientSideRowModelApiModule, ColumnMenuModule, DateFilterModule, PaginationModule, CellStyleModule, ContextMenuModule, PinnedRowModule, SetFilterModule, ClipboardModule, ...(process.env.NODE_ENV !== "production" ? [ValidationModule] : []),]);

export const useUnitEconomyAggrid = () => {
    const gridApi = shallowRef(null);
    const rowData = ref(null);
    const pinnedBottomRowData = ref([]);
    const loading = ref(false);
    const error = ref(null);

    const columnDefs = ref([
        {
            field: "orderNumber",
            filter: "agSetColumnFilter",
            cellRenderer: "agGroupCellRenderer",
            filterParams: {alwaysShowBothConditions: true, buttons: ["apply", "reset"], closeOnApply: true}
        },
        {
            field: "postingNumber",
            filter: "agSetColumnFilter",
            filterParams: {alwaysShowBothConditions: true, buttons: ["apply", "reset"], closeOnApply: true}
        },
        {
            field: "createdAt",
            filter: "agDateColumnFilter",
        },
        {
            field: "product",
            filter: "agSetColumnFilter",
            filterParams: {alwaysShowBothConditions: true, buttons: ["apply", "reset"], closeOnApply: true}
        },
        {
            field: "price",
            filter: "agNumberColumnFilter",
            filterParams: {alwaysShowBothConditions: true, buttons: ["apply", "reset"], closeOnApply: true},
            valueFormatter: rubFormatter
        },
        {
            field: "status",
            filter: "agSetColumnFilter",
            cellRenderer: (params) => {
                const value = params.value;
                let color = "";
                switch (value) {
                    case "Отмена ПВЗ":
                    case "Моментальная отмена":
                        color = "bg-red-500 text-white";
                        break;
                    case "Ожидает доставки":
                    case "Ожидает сборки":
                    case "Доставляется":
                        color = "bg-yellow-500 text-black";
                        break;
                    case "Ожидаем оплаты":
                        color = "bg-sky-500 text-white";
                        break;
                    case "Доставлен":
                        color = "bg-green-500 text-white";
                        break;
                    case "Возврат":
                        color = "bg-purple-600 text-white";
                        break;
                    default:
                        color = "bg-gray-300 text-black";
                }
                return `<span class="px-2 py-1 rounded-full text-xs font-semibold ${color}">${value}</span>`;
            }
        },
        {field: "costPrice", valueFormatter: rubFormatter},
        {field: "margin", valueFormatter: rubFormatter},
        {field: "totalServices", valueFormatter: rubFormatter},
    ]);

    const defaultColDef = ref({flex: 1});

    const detailCellRendererParams = ref({
        detailGridOptions: {
            columnDefs: [{field: "name"}, {field: "price"}],
            defaultColDef: {flex: 1, filter: true}
        },
        getDetailRowData: (params) => {
            params.successCallback(Array.isArray(params.data?.services) ? params.data.services : []);
        },
        isRowMaster: (data) => Array.isArray(data?.services) && data.services.length > 0
    });

    function rubFormatter(params) {
        if (params.value == null) return "";
        return currency(params.value, {
            symbol: "₽",
            separator: " ",
            decimal: ",",
            precision: 2,
            pattern: "# !",
            negativePattern: "-# !"
        }).format();
    }

    function updateTotals(api) {
        const totals = {orderNumber: "Итого", price: 0, costPrice: 0, margin: 0, totalServices: 0};
        api.forEachNodeAfterFilterAndSort((n) => {
            const d = n.data;
            if (!d) return;
            totals.price += d.price || 0;
            totals.costPrice += d.costPrice || 0;
            totals.margin += d.margin || 0;
            totals.totalServices += d.totalServices || 0;

            console.log("Row createdAt:", n.data.createdAt, typeof n.data.createdAt);
        });
        pinnedBottomRowData.value = [totals];
    }

    function applyData(api, data) {
        rowData.value = Array.isArray(data) ? data : [];
        rowData.value.forEach((r) => {
            if (!Array.isArray(r?.services)) r.services = [];
        });
        if (api) updateTotals(api);
    }

    async function fetchData(url = `${api}/unit/all`) {
        loading.value = true;
        error.value = null;
        try {
            const resp = await fetch(url, {
                headers: {
                    "ngrok-skip-browser-warning": "true",
                },
                credentials: "include",
            });
            if (!resp.ok) throw new Error("HTTP " + resp.status);
            const data = await resp.json();
            applyData(gridApi.value, data);
        } catch (e) {
            error.value = e?.message || "Fetch error";
            applyData(gridApi.value, []);
        } finally {
            loading.value = false;
        }
    }

    async function reloadData() {
        await fetchData(`${api}/unit/sync`, {});
    }

    function onGridReady(params) {
        gridApi.value = params.api;

        params.api.setGridOption(
            'isRowMaster',
            (data) => Array.isArray(data?.services) && data.services.length > 0
        );

        fetchData();
    }

    function onFirstDataRendered(params) {
        setTimeout(() => {
            params.api.getDisplayedRowAtIndex(1)?.setExpanded(false);
        }, 0);
    }

    function onFilterChanged(params) {
        updateTotals(params.api);

        // покажет все применённые фильтры
        console.log("Active filter model:", params.api.getFilterModel());

        // например отдельно по createdAt
        const model = params.api.getFilterModel()?.createdAt;
        if (model) {
            console.log("CreatedAt filter model:", model);
        }
    }

    function onSortChanged(params) {
        updateTotals(params.api);
    }

    function onPaginationChanged(params) {
        updateTotals(params.api);
    }

    const pagination = ref(true);
    const paginationPageSize = ref(50);
    const paginationPageSizeSelector = ref([10, 20, 50, 100]);

    return {
        // state
        rowData,
        pinnedBottomRowData,
        loading,
        error,

        // grid
        columnDefs,
        defaultColDef,
        detailCellRendererParams,
        onGridReady,
        onFirstDataRendered,
        onFilterChanged,
        onSortChanged,
        onPaginationChanged,

        // pagination
        pagination,
        paginationPageSize,
        paginationPageSizeSelector,

        // actions
        reloadData
    };
};
