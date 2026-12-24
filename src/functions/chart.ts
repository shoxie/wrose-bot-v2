import quickchart from "quickchart-js";

// The package types describe its CommonJS build, but the ES module that Node
// loads exports the class directly
const QuickChart = quickchart as unknown as typeof quickchart.default;

export interface Dataset {
  label: string;
  data: number[];
  borderColor: string;
  fill: boolean;
  steppedLine?: boolean;
}

function drawChart(
  type: "line" | "bar",
  title: string,
  labels: string[],
  datasets: Dataset[]
) {
  return new QuickChart()
    .setConfig({
      type,
      data: { labels, datasets },
      options: {
        responsive: true,
        title: { display: true, text: title },
      },
    })
    .getShortUrl();
}

export const drawLineChart = (
  title: string,
  labels: string[],
  datasets: Dataset[]
) => drawChart("line", title, labels, datasets);

export const drawBarChart = (
  title: string,
  labels: string[],
  datasets: Dataset[]
) => drawChart("bar", title, labels, datasets);
