using System.Text.Json;

namespace CarSeer.API.Services;

public class NhtsaClient
{
    private readonly HttpClient _http;
    private static readonly JsonSerializerOptions JsonOpts = new() { PropertyNameCaseInsensitive = true };

    public NhtsaClient(HttpClient http) => _http = http;

    public async Task<List<MakeDto>> GetMakes()
    {
        var json = await _http.GetStringAsync("vehicles/getallmakes?format=json");
        var data = JsonSerializer.Deserialize<NhtsaResponse<MakeDto>>(json, JsonOpts);
        return data?.Results ?? [];
    }

    public async Task<List<VehicleTypeDto>> GetTypes(int makeId)
    {
        var json = await _http.GetStringAsync($"vehicles/GetVehicleTypesForMakeId/{makeId}?format=json");
        var data = JsonSerializer.Deserialize<NhtsaResponse<VehicleTypeDto>>(json, JsonOpts);
        return data?.Results ?? [];
    }

    public async Task<List<ModelDto>> GetModels(int makeId, int year)
    {
        var json = await _http.GetStringAsync($"vehicles/GetModelsForMakeIdYear/makeId/{makeId}/modelyear/{year}?format=json");
        var data = JsonSerializer.Deserialize<NhtsaResponse<ModelDto>>(json, JsonOpts);
        return data?.Results ?? [];
    }
}

public record MakeDto(int Make_ID, string Make_Name);
public record VehicleTypeDto(int VehicleTypeId, string VehicleTypeName);
public record ModelDto(int Model_ID, string Model_Name, int Make_ID, string Make_Name);

public class NhtsaResponse<T>
{
    public List<T> Results { get; set; } = [];
}
