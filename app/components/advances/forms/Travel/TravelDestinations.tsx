"use client";

import React, { useEffect, useState, useCallback, useMemo } from "react";
import { Save, Trash2 } from "lucide-react";
import { useMySetups } from "../../../../context/SetupContext";
import { createResource, deleteResource, getResource } from "../../../../lib/api/http";
import Swal from "sweetalert2";
import { TravelRequest } from "../../../../types/travel";
import { formatDate } from "../../../../utils/dateFormats";
import { usePageLoader } from "../../../../context/PageLoaderContext";
import FormSelect from "@/app/components/inputs/FormSelect";
import FormInput from "@/app/components/inputs/FormInput";
import { format } from "date-fns";

// Types
interface City {
  code: string;
  city: string;
}

interface Country {
  [key: string]: any;
}

interface TransportMode {
  [key: string]: any;
}

interface Destination {
  documentType: string;
  documentNo: string;
  originCountryCode: string;
  originCountryName?: string;
  originCity: string;
  destinationCountryCode: string;
  destinationCountryName?: string;
  destinationCity: string;
  travelDate: string;
  modeOfTransport: string;
  visaRequired?: string;
  [key: string]: any;
}

interface TravelDestinationFormProps {
  destination: Destination;
  index: number;
  originCities: City[];
  destinationCities: City[];
  modeOfTransport: TransportMode[];
  countries: Country[];
  isRegional: boolean;
  isLocal: boolean;
  departureDate: string;
  onFieldChange: (index: number, field: string, value: string) => void;
  onSave: (index: number) => void;
  onRemove: (index: number) => void;
}

interface TravelDestinationsProps {
  travelRequestHeader: TravelRequest;
  isReadOnly: boolean;
  onSubmit: (requestNo: string) => void;
}

// Components
const TravelDestinationForm: React.FC<TravelDestinationFormProps> = ({
                                                                       destination,
                                                                       index,
                                                                       originCities,
                                                                       destinationCities,
                                                                       modeOfTransport,
                                                                       countries,
                                                                       isRegional,
                                                                       isLocal,
                                                                       departureDate,
                                                                       onFieldChange,
                                                                       onSave,
                                                                       onRemove,
                                                                     }) => {
  const minDate = format(new Date(), 'yyyy-MM-dd');

  const countryOptions = useMemo(() => {
    const filteredCountries = isLocal
      ? countries.filter(country => country.code === '254')
      : isRegional
        ? countries.filter(country => country.regional)
        : countries;

    return filteredCountries.map(item => ({code: item.code, description: item.name}))
  }, [countries, isLocal, isRegional]);

  const originCityOptions = useMemo(
    () => originCities.map(city => ({code: city.city, description: city.city})),
    [originCities]
  );

  const destinationCityOptions = useMemo(
    () => destinationCities.map(city => ({code: city.city, description: city.city})),
    [destinationCities]
  );

  const transportOptions = useMemo(
    () => modeOfTransport.map(mode => ({code: mode.code, description: mode.description})),
    [modeOfTransport]
  );

  return (
    <div className="row g-2 mb-2 pb-2 border-bottom m-1">
      <div className="col-md-6 col-lg-4">
        <FormSelect
          label="Origin Country"
          placeholder="-- Select Country --"
          id={`originCountryCode-${index}`}
          value={destination.originCountryCode}
          onChange={(value) => onFieldChange(index, "originCountryCode", value)}
          options={countryOptions}
          required
          isSearchable={true}
        />
      </div>

      <div className="col-md-6 col-lg-4">
        <FormSelect
          label="Origin City"
          id={`originCity-${index}`}
          placeholder="-- Select City --"
          value={destination.originCity}
          onChange={(value) => onFieldChange(index, "originCity", value)}
          options={originCityOptions}
          required
          isSearchable={true}
        />
      </div>

      <div className="col-md-6 col-lg-4">
        <FormSelect
          label="Destination Country"
          placeholder="-- Select Country --"
          id={`destinationCountryCode-${index}`}
          value={destination.destinationCountryCode}
          onChange={(value) => onFieldChange(index, "destinationCountryCode", value)}
          options={countryOptions}
          required
          isSearchable={true}
        />
      </div>

      <div className="col-md-6 col-lg-4">
        <FormSelect
          label="Destination City"
          id={`destinationCity-${index}`}
          placeholder="-- Select City --"
          value={destination.destinationCity}
          onChange={(value) => onFieldChange(index, "destinationCity", value)}
          options={destinationCityOptions}
          required
          isSearchable={true}
        />
      </div>

      <div className="col-md-6 col-lg-4">
        <FormInput
          type="date"
          id={`travelDate-${index}`}
          label="Travel Date"
          value={destination.travelDate}
          min={departureDate || minDate}
          onChange={(value) => onFieldChange(index, "travelDate", value)}
          required
        />
      </div>

      <div className="col-md-6 col-lg-4">
        <FormSelect
          label="Mode of Transport"
          id={`modeOfTransport-${index}`}
          placeholder="-- Select Mode --"
          value={destination.modeOfTransport}
          onChange={(value) => onFieldChange(index, "modeOfTransport", value)}
          options={transportOptions}
          required
        />
      </div>

      <div className="col-12 d-flex gap-2">
        <button
          type="button"
          className="btn btn-outline-success btn-sm"
          onClick={() => onSave(index)}
          title="Save"
        >
          <Save size={16} className="button-icon"/>
          Save
        </button>
        <button
          type="button"
          className="btn btn-outline-danger btn-sm"
          onClick={() => onRemove(index)}
          title="Delete"
        >
          <Trash2 size={16} className="button-icon"/>
          Drop
        </button>
      </div>
    </div>
  );
};

const TravelDestinationsTable: React.FC<{
  routes: TravelRequest['travelRequestRoutes'];
  isReadOnly: boolean;
  onDelete: (route: Destination) => void;
}> = ({routes, isReadOnly, onDelete}) => (
  <table className="table table-bordered align-middle">
    <thead className="table-light">
    <tr>
      <th>From</th>
      <th>To</th>
      <th>Travel Date</th>
      {!isReadOnly && <th className="text-center">Action</th>}
    </tr>
    </thead>
    <tbody>
    {routes.length === 0 ? (
      <tr>
        <td colSpan={4} className="text-center text-muted">
          No destinations added so far.
        </td>
      </tr>
    ) : (
      routes.map((route: Destination) => (
        <tr key={`${route.originCountryCode}-${route.sequenceNo}`}>
          <td>{`${route.originCountryName} - ${route.originCity}`}</td>
          <td>{`${route.destinationCountryName} - ${route.destinationCity}`}</td>
          <td>{formatDate(route.travelDate)}</td>
          {!isReadOnly && (
            <td className="text-center">
              <button
                type="button"
                className="btn btn-sm btn-outline-danger"
                onClick={() => onDelete(route)}
              >
                <Trash2 size={16} className="button-icon"/>
                Delete
              </button>
            </td>
          )}
        </tr>
      ))
    )}
    </tbody>
  </table>
);

const TravelDestinations: React.FC<TravelDestinationsProps> = ({
                                                                 travelRequestHeader,
                                                                 isReadOnly,
                                                                 onSubmit,
                                                               }) => {
  const {countries, modeOfTransport, fetchSetups} = useMySetups();
  const [originCities, setOriginCities] = useState<City[]>([]);
  const [destinationCities, setDestinationCities] = useState<City[]>([]);
  const [destinations, setDestinations] = useState<Destination[]>([]);
  const {dispatcher} = usePageLoader().actions;

  const isLocal = useMemo(
    () => travelRequestHeader.TypeOfTravel === 'Local',
    [travelRequestHeader.TypeOfTravel]
  );

  const isRegional = useMemo(
    () => travelRequestHeader.TypeOfTravel === 'Regional',
    [travelRequestHeader.TypeOfTravel]
  );

  const fetchCities = useCallback(async (
    countryCode: string,
    countryField: 'originCountryCode' | 'destinationCountryCode'
  ) => {
    try {
      if (!countryCode) {
        setOriginCities(countryField === 'originCountryCode' ? [] : originCities);
        setDestinationCities(countryField === 'destinationCountryCode' ? [] : destinationCities);
        return;
      }

      const res = await getResource('cities', {
        params: {filters: {countryRegionCode: countryCode}}
      });

      if (res.error) throw new Error(res.error.message);

      const cities = res.value as City[];
      if (countryField === 'originCountryCode') {
        setOriginCities(cities);
      } else {
        setDestinationCities(cities);
      }
    } catch (error: any) {
      console.error('Error fetching cities:', error.message);
    }
  }, [destinationCities, originCities]);

  const handleDestinationChange = useCallback(async (
    index: number,
    field: string,
    value: string
  ) => {
    setDestinations(prev => {
      const updated = [...prev];
      updated[index][field] = value;
      return updated;
    });

    if (field === "originCountryCode" || field === "destinationCountryCode") {
      await fetchCities(value, field);
    }
  }, [fetchCities]);

  const removeDestination = useCallback((index: number) => {
    setDestinations(prev => prev.filter((_, i) => i !== index));
  }, []);

  const addDestination = useCallback(async () => {
    const newDestination: Destination = {
      originCountryCode: isLocal ? '254' : '',
      originCity: "",
      destinationCountryCode: isLocal ? '254' : '',
      destinationCity: "",
      travelDate: "",
      modeOfTransport: "",
      documentNo: travelRequestHeader.no,
      documentType: travelRequestHeader.documentType,
    };

    setDestinations(prev => [...prev, newDestination]);

    if (isLocal) {
      await Promise.all([
        fetchCities('254', 'originCountryCode'),
        fetchCities('254', 'destinationCountryCode')
      ]);
    }
  }, [fetchCities, isLocal, travelRequestHeader]);

  const saveDestination = useCallback(async (index: number) => {
    const destination = destinations[index];

    try {
      dispatcher({
        type: 'PATCH_LOADING_STATE',
        payload: {loading: true, message: 'Submitting...'}
      });

      const res = await createResource('travelRoutes', {data: destination});

      if (res.error) throw new Error(res.error.message);

      removeDestination(index);
      onSubmit(travelRequestHeader.no);
    } catch (e: any) {
      await Swal.fire('Error!', e.message);
    } finally {
      dispatcher({
        type: 'PATCH_LOADING_STATE',
        payload: {loading: false, message: ''}
      });
    }
  }, [destinations, travelRequestHeader, dispatcher, removeDestination, onSubmit]);

  const deleteDestination = useCallback(async (row: Destination) => {
    try {
      dispatcher({
        type: 'PATCH_LOADING_STATE',
        payload: {loading: true, message: 'Deleting...'}
      });

      const res = await deleteResource('travelRoutes', {
        data: row,
        primaryKey: ['documentType', 'documentNo', 'sequenceNo'],
      });

      if (res.error) throw new Error(res.error.message);

      onSubmit(travelRequestHeader.no);
    } catch (error: any) {
      await Swal.fire('Error!', error.message);
    } finally {
      dispatcher({
        type: 'PATCH_LOADING_STATE',
        payload: {loading: false, message: ''}
      });
    }
  }, [dispatcher, onSubmit, travelRequestHeader.no]);

  useEffect(() => {
    const loadSetupData = async () => {
      try {
        await fetchSetups(["modeOfTransport", "countries"]);
      } catch (error) {
        console.error("Error loading setup data:", error);
      }
    };

    loadSetupData();
  }, [fetchSetups, isLocal, isRegional]);

  return (
    <div className="row">
      {!isReadOnly && (
        <div className="col-12">
          <div className="d-flex justify-content-end align-items-center">
            <button
              type="button"
              className="btn btn-danger mb-2"
              onClick={addDestination}
            >
              <i className="fa fa-plus me-1"></i>
              Add Destination
            </button>
          </div>
        </div>
      )}

      {destinations.length > 0 && (
        <div className="col-12">
          <h5 className="text-dark bg-light p-2">Add Route Details</h5>
        </div>
      )}

      {destinations.map((destination, index) => (
        <div key={index} className="col-12">
          <TravelDestinationForm
            destination={destination}
            index={index}
            originCities={originCities}
            destinationCities={destinationCities}
            modeOfTransport={modeOfTransport}
            countries={countries}
            isRegional={isRegional}
            isLocal={isLocal}
            departureDate={travelRequestHeader.departureDate}
            onFieldChange={handleDestinationChange}
            onSave={saveDestination}
            onRemove={removeDestination}
          />
        </div>
      ))}

      <div className="col-12">
        <TravelDestinationsTable
          routes={travelRequestHeader.travelRequestRoutes}
          isReadOnly={isReadOnly}
          onDelete={deleteDestination}
        />
      </div>
    </div>
  );
};

export default TravelDestinations;