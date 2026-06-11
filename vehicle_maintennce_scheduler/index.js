const axios = require("axios");
const { getAccessToken } = require("../utils/auth");

const BASE_URL = "http://4.224.186.213/evaluation-service";

async function fetchDepots() {
  try {
    const response = await axios.get(`${BASE_URL}/depots`, {
      headers: {
        Authorization: "BEARER "+getAccessToken(),
      },
    });

    return response.data.depots;
  } catch (error) {
    console.log("Could not get depots:", error.message);
    throw error;
  }
}

async function fetchVehicles() {
  try {
    const response = await axios.get(`${BASE_URL}/vehicles`, {
      headers: {
        Authorization: "BEARER "+getAccessToken(),
      },
    });

    return response.data.vehicles;
  } catch (error) {
    console.log("Could not get vehicles:", error.message);
    throw error;
  }
}

function pickBestTasks(vehicles, mechanicHours) {
  const n = vehicles.length;

  // this table stores the best impact we can get for each hour limit
  const dp = Array.from({ length: n + 1 }, () =>
    Array(mechanicHours + 1).fill(0)
  );

  for (let i = 1; i <= n; i++) {
    const vehicle = vehicles[i - 1];

    for (let hours = 0; hours <= mechanicHours; hours++) {
      if (vehicle.Duration <= hours) {
        dp[i][hours] = Math.max(
          vehicle.Impact + dp[i - 1][hours - vehicle.Duration],
          dp[i - 1][hours]
        );
      } else {
        dp[i][hours] = dp[i - 1][hours];
      }
    }
  }

  const selectedTasks = [];
  let hoursLeft = mechanicHours;

  for (let i = n; i > 0; i--) {
    if (dp[i][hoursLeft] !== dp[i - 1][hoursLeft]) {
      const vehicle = vehicles[i - 1];

      selectedTasks.push({
        TaskID: vehicle.TaskID,
        Duration: vehicle.Duration,
        Impact: vehicle.Impact,
      });

      hoursLeft -= vehicle.Duration;
    }
  }

  const totalHoursUsed = selectedTasks.reduce((sum, task) => {
    return sum + task.Duration;
  }, 0);

  return {
    totalImpact: dp[n][mechanicHours],
    totalHoursUsed,
    selectedTasks: selectedTasks.reverse(),
  };
}

async function main() {
  try {
    console.log("Getting depot and vehicle data...\n");

    const [depots, vehicles] = await Promise.all([
      fetchDepots(),
      fetchVehicles(),
    ]);

    const results = [];

    for (const depot of depots) {
      console.log(`Checking depot ${depot.ID}...`);

      const answer = pickBestTasks(vehicles, depot.MechanicHours);

      results.push({
        depotId: depot.ID,
        availableHours: depot.MechanicHours,
        totalHoursUsed: answer.totalHoursUsed,
        totalImpact: answer.totalImpact,
        selectedTasks: answer.selectedTasks,
      });
    }

    console.log("\nFinal result:\n");
    console.log(JSON.stringify(results, null, 2));
  } catch (error) {
    console.log("Something went wrong:", error.message);
  }
}

main();
